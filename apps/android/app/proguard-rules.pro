# Copyright (c) 2026 PaperAxis. All rights reserved.
# R8 rules for PaperMap. Libraries (kotlinx.serialization, MapLibre, OkHttp,
# Firebase, Coil) ship their own consumer rules; these cover our own code.

# API models are (de)serialized with kotlinx.serialization; keep names stable
# so field names in JSON and crash traces stay readable.
-keep class com.paperaxis.papermap.data.** { *; }

# Theme catalog entries are looked up by id.
-keep class com.paperaxis.papermap.ui.theme.** { *; }

# socket.io / engine.io use org.json from the platform.
-dontwarn org.json.**
-keep class io.socket.** { *; }

# Keep line numbers for readable stack traces with the mapping file.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
