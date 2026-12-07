plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "de.podolan.nikodetector"
    compileSdk = 35

    defaultConfig {
        applicationId = "de.podolan.nikodetector"
        minSdk = 26
        targetSdk = 34
        versionCode = (System.getenv("VERSION_CODE") ?: "1").toInt()
        versionName = System.getenv("VERSION_NAME") ?: "0.1.0"
    }

    signingConfigs {
        create("niko") {
            storeFile = file("niko.keystore")
            storePassword = "nikopass"
            keyAlias = "niko"
            keyPassword = "nikopass"
        }
    }

    buildTypes {
        getByName("debug") {
            isMinifyEnabled = false
        }
        getByName("release") {
            isMinifyEnabled = false
            // Fixed signing key so in-app updates install over previous versions.
            signingConfig = signingConfigs.getByName("niko")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")
    // Nordic Secure DFU (Firmware-Update der Melder – nRF-Chip, Buttonless DFU)
    implementation("no.nordicsemi.android:dfu:2.6.0")
}
