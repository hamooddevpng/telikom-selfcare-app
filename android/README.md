# Telikom Self-Care Android demo

This is a small Android wrapper for the Wantok and Raggiana web demos. It starts
on Wantok and keeps both concepts under the same HTTPS origin. The installed
app has no browser toolbar. System navigation and keyboard insets remain
available. It requires Android 7.0 (API 24) or newer, an up-to-date Android
System WebView, and an internet connection to load the demo.

## Build

Use JDK 17 and Android SDK Platform 36 with Build Tools 36.0.0. In Android Studio,
open this `android` directory, or run from here:

```sh
./gradlew testDebugUnitTest lintDebug assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

On Windows use `gradlew.bat`. The debug APK is for sideloading and demonstration,
not the Play Store. Do not commit local SDK paths, signing keys or build
outputs. Updating an APK requires the same signature; uninstalling a
differently signed demo will clear its local sample data.

## Behavior

- The web app owns screen history, transactions and catalogue content. Android
  Back follows immediate WebView history, then asks before closing at the root.
  Normal rotation keeps the WebView; the wrapper attempts to restore WebView
  history after recreation. Unsubmitted form state isn't guaranteed after
  force-stopping the app or losing the WebView renderer.
- Safe insets keep controls out of system bars and the keyboard. A native
  loading bar and retry screen handle initial network, TLS, server and
  renderer errors. This is not an offline app.
- Only the known HTTPS demo screens open inside the WebView. User-selected
  external HTTPS links go to the browser and the 1555 link opens the dialer
  without placing a call. No external page gets the receipt channel.
- Receipt saving uses Android's document picker; copying a reference uses the
  system clipboard. The origin-restricted message channel only accepts a demo
  receipt or reference. It does not grant storage permissions. Use sample data
  only. No live payment, OTP or real customer account is connected.

## Physical phone release check

1. Fresh install. Open Wantok; switch to Raggiana, then use system Back. Open
   Plans, search, compare two plans, open a detail and Back to the same picks.
2. Open Recharge, type an amount, review, press system Back and check the
   amount is still present. From the review, confirm a **sample** transaction,
   save the receipt to Downloads, and copy its reference. Confirm no duplicate
   transaction on Back/Forward. At the home root check Stay and Close.
3. On a small phone, open Sign up and type into the fields with the keyboard
   showing. Check the focused fields and submit control remain reachable by
   scrolling. Rotate, test gesture and three-button navigation, and repeat
   with Android font size at 150%.
4. Cold-start in airplane mode; check the error and retry after reconnecting.
   Background/resume the app during checkout. From Help, check that Call 1555
   opens the dialer only; return to the same app screen.
