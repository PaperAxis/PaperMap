package com.paperaxis.papermap.update

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.paperaxis.papermap.MainActivity
import com.paperaxis.papermap.PaperMapApp
import com.paperaxis.papermap.R
import com.paperaxis.papermap.data.AndroidRelease
import com.paperaxis.papermap.notify.Notifier
import kotlinx.coroutines.CancellationException
import java.util.concurrent.TimeUnit

private const val CHANNEL = "app_updates"
private const val NOTIFICATION = 4201

fun scheduleUpdates(context: Context) {
    val check = PeriodicWorkRequestBuilder<UpdateWorker>(6, TimeUnit.HOURS)
        .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
        .build()
    WorkManager.getInstance(context).enqueueUniquePeriodicWork(
        "check_updates", ExistingPeriodicWorkPolicy.KEEP, check,
    )
}

class UpdateWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    private val app = applicationContext as PaperMapApp
    private val updater = Updater(app, app.api.http, app.session)

    override suspend fun doWork(): Result {
        try {
            if ("download_apk" in tags) {
                val release = updater.pending() ?: return Result.success()
                updater.prepare(release)
            } else {
                val release = updater.check(force = true)
                if (release != null) {
                    notifyOnce(release)
                    if (!updater.downloaded(release)) {
                        val download = OneTimeWorkRequestBuilder<UpdateWorker>()
                            .addTag("download_apk")
                            .setConstraints(Constraints.Builder()
                                .setRequiredNetworkType(NetworkType.UNMETERED)
                                .setRequiresStorageNotLow(true).build())
                            .build()
                        WorkManager.getInstance(app).enqueueUniqueWork(
                            "download_apk", ExistingWorkPolicy.KEEP, download,
                        )
                    }
                } else {
                    app.getSystemService(NotificationManager::class.java).cancel(CHANNEL, NOTIFICATION)
                }
            }
            return Result.success()
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            return if (runAttemptCount < 3) Result.retry() else Result.failure()
        }
    }

    private fun notifyOnce(release: AndroidRelease) {
        val prefs = app.getSharedPreferences("paper_updates", Context.MODE_PRIVATE)
        if (prefs.getInt("notified", 0) >= release.versionCode || !Notifier.canPost(app)) return
        val manager = app.getSystemService(NotificationManager::class.java)
        if (!manager.areNotificationsEnabled()) return
        if (Build.VERSION.SDK_INT >= 26) {
            manager.createNotificationChannel(
                NotificationChannel(CHANNEL, "Uygulama güncellemeleri", NotificationManager.IMPORTANCE_DEFAULT),
            )
            if (manager.getNotificationChannel(CHANNEL)?.importance == NotificationManager.IMPORTANCE_NONE) return
        }
        val intent = Intent(app, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra(Notifier.EXTRA_OPEN, "update")
        val pending = PendingIntent.getActivity(app, NOTIFICATION, intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val notification = NotificationCompat.Builder(app, CHANNEL)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle("PaperMap ${release.version} çıktı")
            .setContentText("Yeni sürümü yüklemek için dokun.")
            .setContentIntent(pending)
            .setAutoCancel(true)
            .build()
        manager.notify(CHANNEL, NOTIFICATION, notification)
        prefs.edit().putInt("notified", release.versionCode).apply()
    }
}
