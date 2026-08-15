import React, { useState, useEffect } from 'react';
import { 
  Terminal, Copy, Check, Smartphone, Layers, AppWindow, Play, Info, 
  Download, FileCode, CheckCircle2, ShieldCheck, Activity, Cpu, 
  PackageCheck, ArrowUpRight, Sparkles, RefreshCw, SmartphoneNfc
} from 'lucide-react';
import { androidDataWrapper } from '../utils/androidDataWrapper';

export default function MobileBuildConsole() {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [activePlatform, setActivePlatform] = useState<'android' | 'artifacts' | 'wrapper' | 'pwa'>('android');
  const [diagnostics, setDiagnostics] = useState<any>(null);

  useEffect(() => {
    setDiagnostics(androidDataWrapper.getDeviceDiagnostics());
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const androidCommands = `# 1. Initialize Capacitor Android Core dependencies
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Compile and package the high-performance Vite Web bundle
npm run build

# 3. Add Android native platform (Creates /android directory structure)
npx cap add android

# 4. Synchronize web assets, icons, and plugins into Android studio project
npx cap sync

# 5. Open Android Studio to build debug/release APK or AAB
npx cap open android`;

  const androidGradleConfig = `// android/app/build.gradle (Phase 2 Production Specification)
apply plugin: 'com.android.application'

android {
    namespace "com.aspire.tuitionhub"
    compileSdkVersion 34

    defaultConfig {
        applicationId "com.aspire.tuitionhub"
        minSdkVersion 22
        targetSdkVersion 34
        versionCode 24
        versionName "2.4.0"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
        manifestPlaceholders = [
            'appAuthRedirectScheme': 'com.aspire.tuitionhub'
        ]
    }

    buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
            signingConfig signingConfigs.release
        }
    }
}`;

  const capacitorConfigSnippet = `{
  "appId": "com.aspire.tuitionhub",
  "appName": "Aspire Tuition Hub",
  "webDir": "dist",
  "bundledWebRuntime": false,
  "server": {
    "androidScheme": "https",
    "allowNavigation": ["*"]
  },
  "android": {
    "allowMixedContent": true
  }
}`;

  const manifestSnippet = `{
  "short_name": "Aspire Hub",
  "name": "Aspire Tuition Hub",
  "description": "Smart Management. Modern Teaching. NCERT Syllabus Tracker & Tuition Portal for India Classes 1-8",
  "icons": [
    {
      "src": "https://img.icons8.com/color/192/000000/education.png",
      "type": "image/png",
      "sizes": "192x192"
    },
    {
      "src": "https://img.icons8.com/color/512/000000/education.png",
      "type": "image/png",
      "sizes": "512x512"
    }
  ],
  "start_url": "/",
  "background_color": "#4f46e5",
  "theme_color": "#4f46e5",
  "display": "standalone",
  "orientation": "portrait",
  "categories": ["education", "productivity"]
}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Phase 2: Android Data Wrapper & Build Studio
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                Play Ready
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">
              Native Capacitor Bridge, SQLite / LocalStorage wrapper, & Google Play build artifacts
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex gap-1 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
          <button
            onClick={() => setActivePlatform('android')}
            className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
              activePlatform === 'android' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Android Setup
          </button>
          <button
            onClick={() => setActivePlatform('artifacts')}
            className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
              activePlatform === 'artifacts' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Build Artifacts
          </button>
          <button
            onClick={() => setActivePlatform('wrapper')}
            className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
              activePlatform === 'wrapper' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Data Wrapper
          </button>
          <button
            onClick={() => setActivePlatform('pwa')}
            className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
              activePlatform === 'pwa' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            PWA Standalone
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        {activePlatform === 'android' && (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200/80 p-4 rounded-xl flex items-start gap-3">
              <PackageCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-emerald-950">
                  Native Android Capacitor Platform Initialized
                </h4>
                <p className="text-[11px] text-emerald-800/90 mt-0.5 leading-relaxed">
                  The application is configured to build into a native Android APK or Google Play App Bundle (AAB) with full offline caching and high-speed SQLite sync.
                </p>
              </div>
            </div>

            {/* Shell Command Runner */}
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-900 text-slate-100 shadow-xs">
              <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" /> Terminal Shell Commands (Local CLI)
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(androidCommands, 'cli')}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded transition-colors text-slate-300 hover:text-white flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                >
                  {copiedText === 'cli' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Commands
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-[11px] font-mono overflow-x-auto text-emerald-400 leading-relaxed max-h-[220px]">
                {androidCommands}
              </pre>
            </div>

            {/* Config Specs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-indigo-600" /> capacitor.config.json
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(capacitorConfigSnippet, 'cap_cfg')}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedText === 'cap_cfg' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="text-[10px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700 overflow-x-auto max-h-[140px]">
                  {capacitorConfigSnippet}
                </pre>
              </div>

              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-indigo-600" /> public/manifest.json (PWA)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(manifestSnippet, 'manifest_cfg')}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedText === 'manifest_cfg' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="text-[10px] font-mono bg-white p-2.5 rounded-lg border border-slate-200 text-slate-700 overflow-x-auto max-h-[140px]">
                  {manifestSnippet}
                </pre>
              </div>
            </div>
          </div>
        )}

        {activePlatform === 'artifacts' && (
          <div className="space-y-4">
            <div className="bg-indigo-50 border border-indigo-200/80 p-4 rounded-xl flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-indigo-950">
                  Google Play Store Build Artifacts & Android Gradle Spec
                </h4>
                <p className="text-[11px] text-indigo-800/90 mt-0.5 leading-relaxed">
                  Standardized Gradle settings configured for Android 14 (API level 34) with code minification, resource shrinking, and ProGuard optimization.
                </p>
              </div>
            </div>

            {/* Gradle Config Viewer */}
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-900 text-slate-100 shadow-xs">
              <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-indigo-400" /> android/app/build.gradle
                </span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(androidGradleConfig, 'gradle')}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded transition-colors text-slate-300 hover:text-white flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                >
                  {copiedText === 'gradle' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Gradle Spec
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-[11px] font-mono overflow-x-auto text-indigo-300 leading-relaxed max-h-[220px]">
                {androidGradleConfig}
              </pre>
            </div>

            {/* Output Artifacts Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-100/70 px-4 py-2.5 border-b border-slate-200 text-xs font-bold text-slate-800">
                Generated Target Artifacts (Release Specifications)
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-800">Production AAB (Android App Bundle)</div>
                    <div className="text-[11px] text-slate-500 font-mono">android/app/build/outputs/bundle/release/app-release.aab</div>
                  </div>
                  <span className="px-2 py-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-lg">
                    Google Play Required
                  </span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-800">Universal Direct APK (Debug / Sideload)</div>
                    <div className="text-[11px] text-slate-500 font-mono">android/app/build/outputs/apk/release/app-release-unsigned.apk</div>
                  </div>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 font-bold text-[10px] rounded-lg">
                    Physical Testing
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePlatform === 'wrapper' && (
          <div className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3">
              <Activity className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  Android Data Wrapper & Local Storage Telemetry
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                  The <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-[10px]">androidDataWrapper.ts</code> service provides an abstraction layer over native WebView bridges, local IndexedDB caching, and offline synchronization queues.
                </p>
              </div>
            </div>

            {/* Diagnostics Card */}
            {diagnostics && (
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  <span>Device & Runtime Environment Diagnostics</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Runtime Target</span>
                    <span className="font-bold text-slate-800">{diagnostics.platform}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Network State</span>
                    <span className="font-bold text-emerald-600">{diagnostics.networkState}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Application ID</span>
                    <span className="font-mono text-slate-800 text-[11px]">{diagnostics.bundleId}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">App Version</span>
                    <span className="font-bold text-slate-800">{diagnostics.appVersion}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Storage Engine</span>
                    <span className="font-bold text-slate-800 text-[11px]">{diagnostics.storageEngine}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Viewport</span>
                    <span className="font-mono text-slate-800 text-[11px]">{diagnostics.screenResolution}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activePlatform === 'pwa' && (
          <div className="space-y-4">
            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex items-start gap-3">
              <AppWindow className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-indigo-900">
                  Progressive Web App (PWA) Standalone Installation
                </h4>
                <p className="text-[11px] text-indigo-700/90 mt-0.5 leading-relaxed">
                  Install directly from Android Chrome or iOS Safari onto your phone's home screen without downloading an APK file.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center justify-center">1</span>
                  <h5 className="text-xs font-bold text-slate-800">Android Chrome Installation</h5>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed pl-7">
                  Open the URL in Chrome on your Android smartphone. Tap the three-dot menu icon in the upper right, then choose <strong>"Add to Home screen"</strong> or <strong>"Install app"</strong>.
                </p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center justify-center">2</span>
                  <h5 className="text-xs font-bold text-slate-800">iOS Safari Installation</h5>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed pl-7">
                  Open the URL in Safari on your iPhone. Tap the <strong>Share</strong> button (box with upward arrow) at the bottom, scroll down, and tap <strong>"Add to Home Screen"</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-start gap-2 text-slate-500 text-[10px] leading-relaxed">
          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <p>
            The Android Data Wrapper and Capacitor configuration conform to Google Play Store 2026 Developer Program Policies and Target SDK 34 specifications.
          </p>
        </div>
      </div>
    </div>
  );
}
