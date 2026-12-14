#!/bin/bash
# Builds an installable Android package around the published pages. No Gradle: aapt, javac, dx, zipalign, apksigner
# (Ubuntu: apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23; python3 with Pillow for the icon).
#   android/build.sh <web dir: index.html, king.html, war.html, adventure.html, js/> <keystore> <out.apk>
# The keystore is made on first use and is NEVER kept in this repository (*.jks and *.keystore are ignored): keep it somewhere
# private. An update only installs over an earlier copy when it is signed with the same keystore.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; WEB="$1"; KS="$2"; OUT="$3"
JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"; W="$(mktemp -d)"; PASS="${KS_PASS:-soldierking}"
mkdir -p "$W/assets" "$W/res/drawable" "$W/classes" "$W/dex"
cp "$WEB"/index.html "$WEB"/king.html "$WEB"/war.html "$WEB"/adventure.html "$W/assets/"; cp -r "$WEB/js" "$W/assets/js"
python3 "$HERE/icon.py" "$W/res/drawable/icon.png"
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d "$W/classes" $(find "$HERE/src" -name '*.java') 2>&1 | grep -v "bootstrap class path\|^Picked up\|warning" || true
dalvik-exchange --dex --output="$W/dex/classes.dex" "$W/classes"
aapt package -f -M "$HERE/AndroidManifest.xml" -S "$W/res" -A "$W/assets" -I "$JAR" -F "$W/raw.apk"
(cd "$W/dex" && aapt add "$W/raw.apk" classes.dex > /dev/null)
zipalign -f 4 "$W/raw.apk" "$W/aligned.apk"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass "$PASS" -keypass "$PASS" -alias soldierking -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=The Soldier King" 2>/dev/null
apksigner sign --ks "$KS" --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --out "$OUT" "$W/aligned.apk"
apksigner verify --print-certs "$OUT" | head -2; rm -rf "$W"; ls -la "$OUT"
