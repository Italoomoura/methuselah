# Added to android/app/proguard-rules.pro by .github/workflows/android.yml.
# R8 (release minify) removed the no-argument constructor of WorkManager's Room database, which is created by
# reflection, and the app crashed at launch (APK 1.0.7). WorkManager comes with the live update plugin.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
-keep class androidx.work.** { *; }
-keep class ee.forgr.capacitor_updater.** { *; }
