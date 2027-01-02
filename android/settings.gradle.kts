// Pocket Rush 안드로이드 앱: 게임 사이트를 주소창 없이 여는 TWA(Trusted Web Activity) 껍데기.
// 빌드는 .github/workflows/android.yml 이 한다. 손으로 할 때는 android/ 에서 gradle bundleRelease -PappHost=<게임 주소 호스트>
pluginManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories { google(); mavenCentral() }
}
rootProject.name = "pocket-rush"
include(":app")
