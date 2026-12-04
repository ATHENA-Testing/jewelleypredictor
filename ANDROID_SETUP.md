# MetalPredict Pro — Android Studio setup

## Open and sync

1. Export to GitHub and pull the latest project locally (`git pull`).
2. Install Node.js 22+ and Android Studio with Android SDK 36. Use Java/JDK 21 for Capacitor 8.
3. From the project root run `npm install`, `npm run build`, then `npx cap sync android`.
4. Run `npx cap open android`, or open the `android` folder in Android Studio. Allow Gradle sync to finish.
5. After every web/native update, pull changes, rebuild web assets and run `npx cap sync android` again.

Application ID: `com.metalpredict.pro`. Minimum Android version: Android 7 / API 24. Target/compile SDK: 36.
Production uses bundled assets, not the Lovable preview URL; cloud features still require internet.

## Generate packages

- Debug APK: Android Studio **Build → Generate App Bundles or APKs → Generate APKs**, or `./gradlew assembleDebug` from `android`.
- Signed APK: **Build → Generate Signed App Bundle or APK → APK**. Create/select your private keystore and choose release.
- Play Store AAB: same wizard, select **Android App Bundle**. Keep your keystore/passwords outside Git and back them up securely.
- Increase `versionCode` before each Play Store update. An unsigned release APK is not a signed production package.

## Sign-in and recovery

Allow `metalpredict://auth/callback` and `metalpredict://auth/reset-password` in the hosted authentication redirect configuration.
Email/password login is present. Google OAuth must still be verified with an external browser on a real device; custom-scheme support must be confirmed with the hosted provider before release.
Never place private provider keys or administrator passwords in Android assets.

## Notifications and release checks

Notification permission and in-app preferences are present. Local notifications are not background push delivery. Firebase configuration, genuine device registration, and a secure sender are still required for closed-app alerts.

Before public distribution test login, Google sign-in, verified password recovery, paid checkout, admin denial for regular users, premium access, permission denial, rotation, slow/offline networks, and notifications on Android API 24, 33 and 36 devices.
Confirm Google Play billing requirements for digital subscriptions before publishing Razorpay checkout in a Play-distributed app.

The APK, signed release and AAB have not been verified in this sandbox because Java/Android SDK are unavailable. No claim of Play Store readiness is made until device tests and signing succeed.

Read the Lovable native-app guide: https://docs.lovable.dev/tips-tricks/mobile-apps