#!/usr/bin/env bash
# CI용: 업로드 키 시크릿(base64 글자)을 파일로 풀고, 키 별칭(alias)과 SHA-256 지문을 찾는다.
# 입력(환경 변수): KS = 키 파일 base64, KSP = 비밀번호, KA = 별칭(비우면 키 파일에서 찾는다), OUT = 풀어 둘 파일
# 출력: alias=<별칭> 과 sha256=<지문> 두 줄. Windows PowerShell로 만든 .p12(별칭 없음)와 keytool로 만든 .jks 모두 된다
set -euo pipefail
printf '%s' "$KS" | tr -d ' \r\n' | base64 -d > "$OUT"
pw=$(printf '%s' "$KSP" | tr -d '\r\n')
a=${KA:-}
if [ -z "$a" ]; then
  a=$(keytool -list -v -keystore "$OUT" -storepass "$pw" 2>/dev/null | awk -F': ' '/^Alias name: /{n=substr($0, 13)} /^Entry type: PrivateKeyEntry/{print n; exit}')
fi
[ -n "$a" ] || { echo "키 파일에서 개인 키를 찾지 못했습니다" >&2; exit 1; }
fp=$(keytool -list -v -keystore "$OUT" -storepass "$pw" -alias "$a" 2>/dev/null | sed -n 's/^[[:space:]]*SHA256: //p' | head -1)
[ -n "$fp" ] || { echo "키 지문을 읽지 못했습니다" >&2; exit 1; }
echo "alias=$a"
echo "sha256=$fp"
