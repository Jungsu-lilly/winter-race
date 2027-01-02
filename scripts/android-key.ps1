# Pocket Rush 안드로이드 업로드 키 만들기 + GitHub 시크릿 넣기 (Windows PowerShell 5.1 이상)
# 이 파일 내용을 PowerShell 창에 통째로 붙여 넣거나, irm <raw 주소> | iex 로 받아 실행한다. Java나 keytool은 필요 없다.
# - 키(upload-key.p12)와 비밀번호(upload-key-password.txt)를 내 폴더\PocketRush-upload-key 에 만든다. 비밀번호는 화면에 찍지 않는다
# - 이미 키가 있으면 새로 만들지 않고 그 키를 쓴다 (덮어쓰지 않는다)
# - gh(GitHub CLI)로 저장소 시크릿 ANDROID_KEYSTORE, ANDROID_KEYSTORE_PASSWORD 를 넣고 안드로이드 빌드를 한 번 돌린다
& {
  $ErrorActionPreference = 'Stop'
  $Repo = 'Jungsu-lilly/winter-race'
  $Dir = if ($env:PR_KEY_DIR) { $env:PR_KEY_DIR } else { Join-Path $HOME 'PocketRush-upload-key' }
  $P12 = Join-Path $Dir 'upload-key.p12'
  $PwFile = Join-Path $Dir 'upload-key-password.txt'
  $NoGh = [bool]$env:PR_NO_SECRETS

  if (-not $NoGh) {
    if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
      Write-Host 'GitHub CLI(gh)가 없습니다. 먼저 이 줄을 실행하고, PowerShell 창을 새로 연 뒤 gh auth login 으로 로그인하고, 이 스크립트를 다시 붙여 넣어 주세요:' -ForegroundColor Yellow
      Write-Host '  winget install --id GitHub.cli' -ForegroundColor Cyan
      return
    }
    # PowerShell 5.1은 Stop 상태에서 외부 명령의 오류 출력을 예외로 바꾸므로, gh를 부르는 동안만 Continue로 둔다
    $ErrorActionPreference = 'Continue'
    gh auth status *> $null
    $ghOk = ($LASTEXITCODE -eq 0)
    $ErrorActionPreference = 'Stop'
    if (-not $ghOk) { Write-Host 'gh 로그인이 필요합니다. gh auth login 을 실행한 뒤 이 스크립트를 다시 붙여 넣어 주세요.' -ForegroundColor Yellow; return }
  }

  New-Item -ItemType Directory -Force -Path $Dir | Out-Null
  if ((Test-Path $P12) -and (Test-Path $PwFile)) {
    Write-Host "이미 만든 키가 있어 그대로 씁니다: $P12"
  } elseif ((Test-Path $P12) -or (Test-Path $PwFile)) {
    Write-Host "$Dir 에 키나 비밀번호 파일 하나만 있습니다. 덮어쓰지 않으려고 멈춥니다. 폴더를 확인해 주세요." -ForegroundColor Red
    return
  } else {
    $bytes = New-Object byte[] 30
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); $rng.Dispose()
    $pw = ([Convert]::ToBase64String($bytes) -replace '[+/=]', '')
    $cert = New-SelfSignedCertificate -Type Custom -Subject 'CN=Pocket Rush Upload' -FriendlyName 'upload' `
      -KeyAlgorithm RSA -KeyLength 2048 -HashAlgorithm SHA256 -KeyExportPolicy Exportable -KeyUsage DigitalSignature `
      -CertStoreLocation 'Cert:\CurrentUser\My' -NotAfter (Get-Date).AddYears(30)
    try {
      $sec = ConvertTo-SecureString $pw -AsPlainText -Force
      try { Export-PfxCertificate -Cert $cert -FilePath $P12 -Password $sec -CryptoAlgorithmOption AES256_SHA256 | Out-Null }
      catch { Export-PfxCertificate -Cert $cert -FilePath $P12 -Password $sec | Out-Null }
    } finally {
      # 인증서 저장소에는 남기지 않는다 (키는 .p12 파일에만 있다)
      Remove-Item -Path ("Cert:\CurrentUser\My\" + $cert.Thumbprint) -DeleteKey -ErrorAction SilentlyContinue
    }
    [IO.File]::WriteAllText($PwFile, $pw)
    Write-Host "키를 만들었습니다: $P12" -ForegroundColor Green
  }

  $pw = ([IO.File]::ReadAllText($PwFile)).Trim()
  $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($P12))
  if ($NoGh) { Write-Host '시크릿 넣기는 건너뜁니다 (PR_NO_SECRETS).'; return }

  $ErrorActionPreference = 'Continue'
  gh secret set ANDROID_KEYSTORE --repo $Repo --body $b64
  if ($LASTEXITCODE -ne 0) { Write-Host '시크릿 ANDROID_KEYSTORE 를 넣지 못했습니다. 저장소 권한을 확인해 주세요.' -ForegroundColor Red; return }
  gh secret set ANDROID_KEYSTORE_PASSWORD --repo $Repo --body $pw
  if ($LASTEXITCODE -ne 0) { Write-Host '시크릿 ANDROID_KEYSTORE_PASSWORD 를 넣지 못했습니다.' -ForegroundColor Red; return }
  Write-Host '저장소 시크릿 2개를 넣었습니다.' -ForegroundColor Green
  gh workflow run android.yml --repo $Repo *> $null
  if ($LASTEXITCODE -eq 0) { Write-Host '안드로이드 빌드를 시작했습니다. 10분쯤 뒤 Actions에서 결과를 볼 수 있습니다.' }

  Write-Host ''
  Write-Host '중요: 아래 폴더를 USB나 비밀번호 관리자 같은 PC 밖 안전한 곳에 한 벌 더 백업해 두세요.' -ForegroundColor Yellow
  Write-Host "  $Dir"
  Write-Host '  이 키를 잃어버리면 Play 콘솔에 업로드 키 재설정을 신청해야 합니다. 이 폴더는 누구에게도 보내지 마세요.'
}
