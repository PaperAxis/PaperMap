// Copyright (c) 2026 PaperAxis. All rights reserved.
package com.paperaxis.papermap.update

import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.content.FileProvider
import com.paperaxis.papermap.BuildConfig
import com.paperaxis.papermap.data.AndroidRelease
import com.paperaxis.papermap.data.AppJson
import com.paperaxis.papermap.data.SessionStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.security.MessageDigest

private val PACKAGE_NAME = Regex("^[A-Za-z0-9._-]+\\.apk$")
private const val DAY_MS = 24L * 60 * 60 * 1000

private val downloadLock = Mutex()

/** Only the direct distribution uses PaperUpdates. Android confirms installation. */
class Updater(
    private val context: Context,
    private val http: OkHttpClient,
    private val session: SessionStore,
) {
    suspend fun check(force: Boolean = false): AndroidRelease? = withContext(Dispatchers.IO) {
        // Play builds update only through Google Play (Device and Network Abuse policy).
        if (!BuildConfig.SELF_UPDATE) return@withContext null
        val now = System.currentTimeMillis()
        if (!force && now - session.updateCheckedAt() < DAY_MS) return@withContext null
        val req = Request.Builder()
            .url(BuildConfig.UPDATES_FEED + "releases.android.json")
            .header("Cache-Control", "no-cache")
            .build()
        val release = http.newCall(req).execute().use { res ->
            check(res.isSuccessful) { "Güncelleme kontrol edilemedi" }
            AppJson.decodeFromString(AndroidRelease.serializer(), res.body?.string().orEmpty())
        }
        // Periodic checks must not suppress the in-app prompt when notifications are off.
        if (!force) session.setUpdateCheckedAt(now)
        val available = release.takeIf(::eligible)
        prefs.edit().putString("release", available?.let {
            AppJson.encodeToString(AndroidRelease.serializer(), it)
        }).apply()
        available
    }

    private val prefs = context.getSharedPreferences("paper_updates", Context.MODE_PRIVATE)

    private fun eligible(r: AndroidRelease) = BuildConfig.SELF_UPDATE &&
        r.canUpgrade(BuildConfig.APPLICATION_ID, BuildConfig.VERSION_CODE, Build.VERSION.SDK_INT)

    fun pending(): AndroidRelease? = runCatching {
        AppJson.decodeFromString(AndroidRelease.serializer(), prefs.getString("release", null) ?: return null)
    }.getOrNull()?.takeIf(::eligible)

    private fun target(r: AndroidRelease) = File(context.filesDir, "updates/${r.`package`}")

    fun downloaded(r: AndroidRelease) = eligible(r) && target(r).length() == r.size

    suspend fun prepare(release: AndroidRelease): File = withContext(Dispatchers.IO) {
        downloadLock.withLock {
            require(eligible(release)) { "Geçersiz güncelleme" }
            val file = target(release)
            if (release.matchesFile(file)) return@withLock file
            val dir = checkNotNull(file.parentFile)
            dir.mkdirs()
            dir.listFiles()?.forEach { it.delete() }
            val part = File(dir, "pending.part")
            try {
                val req = Request.Builder().url(BuildConfig.UPDATES_FEED + release.`package`).build()
                http.newCall(req).execute().use { response ->
                    check(response.isSuccessful) { "İndirme başarısız" }
                    val input = checkNotNull(response.body).byteStream()
                    part.outputStream().use { output ->
                        val buffer = ByteArray(64 * 1024)
                        var bytes = 0L
                        while (true) {
                            ensureActive()
                            val count = input.read(buffer)
                            if (count < 0) break
                            bytes += count
                            check(bytes <= release.size) { "Beklenmeyen dosya boyutu" }
                            output.write(buffer, 0, count)
                        }
                    }
                }
                check(release.matchesFile(part)) {
                    "Dosya doğrulanamadı"
                }
                check(part.renameTo(file)) { "Güncelleme kaydedilemedi" }
                file
            } finally {
                part.delete()
            }
        }
    }

    suspend fun downloadAndInstall(release: AndroidRelease): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val target = prepare(release)
            val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", target)
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            withContext(Dispatchers.Main) { context.startActivity(intent) }
        }
    }
}

internal fun AndroidRelease.canUpgrade(appId: String, installed: Int, sdk: Int): Boolean =
    id == appId && versionCode > installed && PACKAGE_NAME.matches(`package`) &&
        sha256.matches(Regex("[a-fA-F0-9]{64}")) && size > 0 && (minSdk == null || minSdk <= sdk)

internal fun AndroidRelease.matchesFile(file: File): Boolean =
    file.isFile && file.length() == size && sha256(file).equals(sha256, ignoreCase = true)

private fun sha256(file: File): String {
    val md = MessageDigest.getInstance("SHA-256")
    file.inputStream().use { input ->
        val buf = ByteArray(64 * 1024)
        while (true) {
            val n = input.read(buf)
            if (n <= 0) break
            md.update(buf, 0, n)
        }
    }
    return md.digest().joinToString("") { "%02x".format(it) }
}
