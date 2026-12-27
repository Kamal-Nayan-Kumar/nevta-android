#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
HTML="${1:-../Neota.html}"
test -s "$HTML" || { echo "Missing $HTML"; exit 1; }
if [[ -n "${ANDROID_HOME:-}" ]]; then
  TOOLS="$ANDROID_HOME/build-tools/35.0.0"
  PLATFORM="$ANDROID_HOME/platforms/android-35/android.jar"
else
  TOOLS="sdk/android-15"
  PLATFORM="sdk/android-35/android.jar"
fi
OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT
mkdir -p "$OUT/assets" "$OUT/classes"
cp "$HTML" "$OUT/assets/Neota.html"
"$TOOLS/aapt2" compile --dir res -o "$OUT/res.zip"
"$TOOLS/aapt2" link -I "$PLATFORM" --manifest AndroidManifest.xml -A "$OUT/assets" -o "$OUT/base.apk" "$OUT/res.zip"
if command -v javac >/dev/null; then
  compiler=(javac)
else
  cat > "$OUT/Javac.java" <<'JAVA'
class Javac {
 public static void main(String[] args) {
  System.exit(javax.tools.ToolProvider.getSystemJavaCompiler().run(null, null, null, args));
 }
}
JAVA
  compiler=(java "$OUT/Javac.java")
fi
"${compiler[@]}" -encoding UTF-8 -source 8 -target 8 -Xlint:-options -classpath "$PLATFORM" -d "$OUT/classes" Main.java
"$TOOLS/d8" --min-api 26 --lib "$PLATFORM" --output "$OUT" "$OUT"/classes/in/neota/demo/*.class
(cd "$OUT"; zip -q base.apk classes.dex)
"$TOOLS/zipalign" -f 4 "$OUT/base.apk" "$OUT/aligned.apk"
if [[ ! -e debug.keystore ]]; then
  keytool -genkeypair -keyalg RSA -keysize 2048 -validity 10000 -keystore debug.keystore -alias androiddebugkey -storepass android -keypass android -dname 'CN=Android Debug,O=Neota,C=IN'
fi
"$TOOLS/apksigner" sign --ks debug.keystore --ks-pass pass:android --v4-signing-enabled false --out "$OUT/signed.apk" "$OUT/aligned.apk"
"$TOOLS/apksigner" verify --verbose "$OUT/signed.apk"
cp "$OUT/signed.apk" ../Neota.apk
