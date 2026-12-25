package com.paperaxis.papermap.update

import com.paperaxis.papermap.data.AndroidRelease
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.Rule
import org.junit.rules.TemporaryFolder

class UpdateTest {
    @get:Rule val folder = TemporaryFolder()
    private val appId = "com.paperaxis.papermap"
    private val release = AndroidRelease(
        id = appId, versionCode = 301, minSdk = 24, size = 3,
        `package` = "PaperMap-3.2.6.apk",
        sha256 = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    )

    @Test fun onlyCompatibleNewerVersions() {
        assertTrue(release.canUpgrade(appId, 300, 24))
        assertFalse(release.canUpgrade(appId, 301, 36))
        assertFalse(release.canUpgrade(appId, 302, 36))
        assertFalse(release.canUpgrade(appId, 300, 23))
        assertFalse(release.canUpgrade("other", 300, 36))
    }

    @Test fun rejectsUnsafeMetadata() {
        assertFalse(release.copy(`package` = "../bad.apk").canUpgrade(appId, 300, 36))
        assertFalse(release.copy(sha256 = "").canUpgrade(appId, 300, 36))
        assertFalse(release.copy(size = 0).canUpgrade(appId, 300, 36))
    }

    @Test fun verifiesCachedBytesBeforeInstalling() {
        val file = folder.newFile()
        file.writeText("abc")
        assertTrue(release.matchesFile(file))
        file.writeText("abd")
        assertFalse(release.matchesFile(file))
        file.writeText("ab")
        assertFalse(release.matchesFile(file))
    }
}
