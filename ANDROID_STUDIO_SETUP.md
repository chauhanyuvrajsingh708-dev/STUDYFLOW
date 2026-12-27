# StudyFlow — Android Studio & Git-Linked App Guide

StudyFlow uses **Capacitor** so the exact web files in this Git repo (`index.html`, `style.css`, `*.js`, icons) power the native Android app directly—zero duplicate code.

## Option A: Open & Build in Android Studio (Windows / Mac / Linux)
1. **Clone from Git right inside Android Studio:**
   - Open **Android Studio** → **Get from VCS** (or *File → New → Project from Version Control*).
   - URL: `https://github.com/chauhanyuvrajsingh708-dev/STUDYFLOW.git`
   - Click **Clone**.
2. **Generate the Android project once** (open Android Studio's **Terminal** tab):
   ```bash
   npm install
   npm run android:init
   ```
   This runs `scripts/sync-android.mjs` (copies latest Git web files into `www/`) and creates the `android/` Gradle project.
3. **Add runtime permissions** (for Voice Calls, Video Calls, Voice Messages & Background Notifications) inside `android/app/src/main/AndroidManifest.xml` right next to `INTERNET`:
   ```xml
   <uses-permission android:name="android.permission.CAMERA" />
   <uses-permission android:name="android.permission.RECORD_AUDIO" />
   <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
   <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
   ```
4. **Open `android/` in Android Studio** (`npm run android:open` or *File → Open → select the `android` folder*).
5. Wait for Gradle Sync, connect your Android phone (or start an Emulator), and click **▶ Run**.

## Updating the Android App after pulling new Git changes
Whenever new updates are pushed to GitHub:
1. Run `git pull origin main`
2. Run `npm run android:sync`
3. Press **▶ Run** in Android Studio!

## Option B: Automatic Cloud APK Builds (No Android Studio Needed)
GitHub Actions workflow `.github/workflows/android-apk.yml` automatically builds `StudyFlow-debug-apk` on every push to `main` (or manually under the **Actions** tab on GitHub → download the `.apk` artifact directly onto your Android phone!).

## Required Firebase Console Setup (for Calls, Reviews, Chat & Notifications)
1. Open **Firebase Console → Firestore Database → Rules**, paste the full contents of `firestore.rules`, and click **Publish** (or run `npx firebase-tools deploy --only firestore:rules` if signed in).
2. Add `localhost` and your Cloudflare domain to **Firebase Authentication → Settings → Authorized domains** and your **reCAPTCHA Enterprise** site key's allowed domains (needed for Capacitor `https://localhost` WebView sign-in & Study AI!).
3. To send Developer Notifications, verify your Firebase Auth **UID** exists as a document ID inside Firestore collection `/admins/{YOUR_UID}`.
