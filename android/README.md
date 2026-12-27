# Build the Android demo

Use Linux, JDK 17 or 21, zip, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` to your SDK directory. From the repository root run

```sh
npm ci
npm run build
npm test
bash android/build.sh
```

The script packages the generated HTML in an Android WebView, signs `Neota.apk` with a local debug key and verifies the signature. Keep `android/debug.keystore` private. The demo package ID is `in.neota.demo`. If you switch signing keys, uninstalling the previous demo clears saved nicknames.

## Check the app

Run `python3 -m pip install playwright`, `python3 -m playwright install chromium` and `python3 ui_test.py` in a demo checkout after building. The UI tests simulate Android speech callbacks.

On a phone, check typed search in airplane mode. Then allow microphone access, ask a question in Hindi, select a numbered result and replay it. Speech support depends on the installed recognizer and text-to-speech engine.
