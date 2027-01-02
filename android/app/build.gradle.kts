plugins {
    id("com.android.application")
}

// 앱이 여는 게임 사이트의 호스트(예: game.example.com). 저장소 변수 APP_HOST나 -PappHost로 정한다.
// 이 주소의 /.well-known/assetlinks.json 에 이 앱 서명 키 지문이 있어야 주소창 없이 전체 화면으로 뜬다.
fun opt(p: String, e: String): String? = ((findProperty(p) as String?) ?: System.getenv(e))?.trim()?.takeIf { it.isNotEmpty() }
val appHost = (opt("appHost", "APP_HOST") ?: "").lowercase()
require(Regex("^([a-z0-9-]+\\.)+[a-z]{2,}$").matches(appHost)) { "appHost(APP_HOST)에 게임 사이트 호스트를 넣어 주세요. 예: game.example.com" }
// 한 번 Play에 올리면 바꿀 수 없다
val appId = opt("appId", "APP_ID") ?: "com.jungsulilly.pocketrush"
// Play는 올릴 때마다 더 큰 번호를 요구한다. CI 실행 번호를 쓴다
val code = (opt("versionCode", "VERSION_CODE") ?: "1").toInt()
val ks = opt("keystore", "ANDROID_KEYSTORE_PATH")

android {
    namespace = "com.pocketrush.twa"
    compileSdk = 36

    defaultConfig {
        applicationId = appId
        minSdk = 21
        targetSdk = 36
        versionCode = code
        versionName = "1.0.$code"
        manifestPlaceholders["host"] = appHost
        resValue("string", "launch_url", "https://$appHost/")
        resValue("string", "asset_statements",
            "[{ \\\"relation\\\": [\\\"delegate_permission/common.handle_all_urls\\\"], \\\"target\\\": { \\\"namespace\\\": \\\"web\\\", \\\"site\\\": \\\"https://$appHost\\\" } }]")
    }

    signingConfigs {
        if (!ks.isNullOrBlank()) create("upload") {
            storeFile = file(ks)
            storePassword = opt("storePassword", "ANDROID_KEYSTORE_PASSWORD")
            keyAlias = opt("keyAlias", "ANDROID_KEY_ALIAS")
            keyPassword = opt("keyPassword", "ANDROID_KEY_PASSWORD") ?: storePassword
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (!ks.isNullOrBlank()) signingConfig = signingConfigs.getByName("upload")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.5.0")
}
