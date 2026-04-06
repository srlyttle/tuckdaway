# Apple Developer & TestFlight Setup Guide

Everything you need to get Keeplike running on your iPhone via TestFlight.

---

## Prerequisites

- A Mac with Xcode installed (latest stable version)
- An iPhone for testing
- An Apple ID

---

## Step 1 — Enrol in the Apple Developer Program

You need a paid Apple Developer account ($99/year) to distribute via TestFlight.

1. Go to [developer.apple.com](https://developer.apple.com)
2. Click **Account** → sign in with your Apple ID
3. Click **Join the Apple Developer Program**
4. Follow the enrollment steps — individual enrollment is fine for a personal app
5. Pay the $99 annual fee
6. Wait for approval — usually instant for individuals, sometimes a few hours

> If you only want to test on your own device without TestFlight, you can use a free Apple ID with Xcode's "Personal Team" but this limits you to 3 apps and requires re-signing every 7 days. The paid account is worth it.

---

## Step 2 — Create an App ID

1. Log in to [developer.apple.com/account](https://developer.apple.com/account)
2. Go to **Certificates, Identifiers & Profiles** → **Identifiers**
3. Click **+** to register a new identifier
4. Select **App IDs** → **App**
5. Fill in:
   - **Description:** Keeplike
   - **Bundle ID:** `com.yourname.keeplike` (use Explicit, not Wildcard)
6. Under **Capabilities**, enable:
   - **App Groups** (required for the share extension to access the same SQLite file)
   - **Push Notifications** (required for reminders)
7. Click **Continue** → **Register**

---

## Step 3 — Create an App Group

The share extension and main app need a shared container to access the same SQLite database.

1. In **Identifiers**, click **+**
2. Select **App Groups**
3. Identifier: `group.com.yourname.keeplike`
4. Click **Continue** → **Register**
5. Go back to your App ID (from Step 2), click it, find **App Groups**, click **Configure**, and link the group you just created

---

## Step 4 — Create the App in App Store Connect

1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. Click **Apps** → **+** → **New App**
3. Fill in:
   - **Platforms:** iOS
   - **Name:** Keeplike
   - **Primary Language:** English
   - **Bundle ID:** select `com.yourname.keeplike` from the dropdown (it will appear after Step 2)
   - **SKU:** `keeplike-001` (internal reference, can be anything)
4. Click **Create**

---

## Step 5 — Configure EAS Build

EAS (Expo Application Services) handles building the app for you — no Xcode build required on your machine.

### Install EAS CLI

```bash
npm install -g eas-cli
eas login
```

### Configure your project

In your Expo project root, run:

```bash
eas build:configure
```

This creates an `eas.json` file. Edit it to look like this:

```json
{
  "cli": {
    "version": ">= 10.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": false
      }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

### Update app.json

Make sure your `app.json` has the correct bundle identifier and App Group:

```json
{
  "expo": {
    "name": "Keeplike",
    "slug": "keeplike",
    "ios": {
      "bundleIdentifier": "com.yourname.keeplike",
      "entitlements": {
        "com.apple.security.application-groups": [
          "group.com.yourname.keeplike"
        ]
      }
    }
  }
}
```

---

## Step 6 — Build for TestFlight

### First build — EAS will handle provisioning

```bash
eas build --platform ios --profile preview
```

On first run it will:
1. Ask if you want EAS to handle provisioning automatically — say **Yes**
2. Sign in with your Apple Developer account when prompted
3. Create provisioning profiles and signing certificates automatically
4. Upload the build to Expo's build servers

The build takes roughly 10-15 minutes. You'll get a URL to monitor progress.

### Download the IPA

When complete, EAS will provide a link to download the `.ipa` file and instructions to upload to TestFlight.

---

## Step 7 — Upload to TestFlight

### Option A — Via EAS Submit (easiest)

```bash
eas submit --platform ios --latest
```

EAS will upload the latest build directly to App Store Connect for you.

### Option B — Via Transporter (manual)

1. Download **Transporter** from the Mac App Store (free, by Apple)
2. Open Transporter, sign in with your Apple ID
3. Drag the `.ipa` file into Transporter
4. Click **Deliver**

---

## Step 8 — Distribute via TestFlight

1. In App Store Connect, go to your app → **TestFlight**
2. Wait for the build to finish processing (usually 5-15 minutes, Apple scans it)
3. Once processed, go to **Internal Testing** → click the build → **Enable for Testing**
4. Add yourself as a tester: **Internal Group** → add your Apple ID

### Install on your iPhone

1. Install the **TestFlight** app on your iPhone (free from the App Store)
2. Open TestFlight — Keeplike will appear automatically if your Apple ID is listed as a tester
3. Tap **Install**

---

## Step 9 — Subsequent Builds

For every new build you want to test:

```bash
eas build --platform ios --profile preview
eas submit --platform ios --latest
```

Then open TestFlight on your phone → **Update**.

---

## Development Builds (Faster Iteration)

For day-to-day development without going through TestFlight every time, use a **development build** — it's like Expo Go but with your custom native code included.

```bash
eas build --platform ios --profile development
```

Install it on your phone once. Then start the dev server:

```bash
npx expo start
```

Your phone will connect over your local network and reload instantly on code changes — no new build needed unless you change native dependencies.

---

---

## GitHub Actions — Automated TestFlight on Merge to Master

The workflow at `.github/workflows/testflight.yml` runs automatically on every merge to `master`. It builds the app via EAS and submits it directly to TestFlight. No manual steps required after setup.

### Required GitHub Secrets

Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.

Add these two secrets:

#### `EXPO_TOKEN`

This authenticates EAS CLI with your Expo account.

1. Go to [expo.dev](https://expo.dev) → sign in
2. Click your avatar → **Access Tokens**
3. Click **Create Token** → name it `github-actions` → copy the token
4. Add it to GitHub Secrets as `EXPO_TOKEN`

#### `APPLE_APP_SPECIFIC_PASSWORD`

Apple requires an app-specific password (not your Apple ID password) for automated uploads.

1. Go to [appleid.apple.com](https://appleid.apple.com) → sign in
2. Under **Sign-In and Security** → **App-Specific Passwords**
3. Click **+** → name it `eas-testflight` → copy the generated password
4. Add it to GitHub Secrets as `APPLE_APP_SPECIFIC_PASSWORD`

### How the workflow works

```
Push / merge to master
        ↓
GitHub Actions runner (ubuntu-latest)
        ↓
npm ci  →  installs dependencies
        ↓
EAS Build  →  builds .ipa on Expo's servers (not the GitHub runner)
        ↓
EAS Submit  →  uploads .ipa to App Store Connect
        ↓
Apple processes build (5–15 min)
        ↓
Build appears in TestFlight → install on iPhone
```

> The actual Xcode compilation happens on Expo's macOS build servers, not on the GitHub runner. The GitHub runner just orchestrates the process. This means you do not need a macOS GitHub runner (which costs more minutes).

### First-time EAS credentials setup

Before the workflow can run unattended, EAS needs to store your Apple credentials. Run this once locally:

```bash
eas build --platform ios --profile production
```

When prompted, sign in with your Apple Developer account. EAS will create and store the provisioning profile and distribution certificate in your Expo account. After that, the GitHub Action can build without any interactive prompts.

---

## Checklist

- [ ] Apple Developer account enrolled and approved
- [ ] App ID created: `com.yourname.keeplike`
- [ ] App Group created: `group.com.yourname.keeplike`
- [ ] App ID linked to App Group
- [ ] App created in App Store Connect
- [ ] EAS CLI installed and logged in
- [ ] `eas.json` configured
- [ ] `app.json` has correct bundle ID and entitlements
- [ ] First build run via `eas build --platform ios --profile preview`
- [ ] Build uploaded to TestFlight via `eas submit`
- [ ] TestFlight app installed on iPhone
- [ ] Keeplike installed via TestFlight and opening on device

**GitHub Actions (automated deploys)**
- [ ] `EXPO_TOKEN` secret added to GitHub repo
- [ ] `APPLE_APP_SPECIFIC_PASSWORD` secret added to GitHub repo
- [ ] First manual EAS build run locally to store Apple credentials in Expo account
- [ ] Merge to master triggers workflow and build appears in TestFlight
