# CampusCrack Mobile App (Phase 1)

Expo / React Native (TypeScript, Expo Router) mobile app for **CampusCrack**, an exam-prep platform for Nigerian university students.

## Prerequisites

- Node.js (LTS recommended)
- **Expo Go** installed on your Android or iOS phone (from Google Play or the App Store)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file from `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Fill in:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_API_BASE_URL` (defaults to `https://campuscrack.com.ng` if omitted)

   > **Security note:** Never put a Supabase `service_role` key in `.env` or any mobile client code.

3. Start the Expo development server:

   ```bash
   npx expo start
   ```

4. Run on your device via **Expo Go**:
   - **Android:** Open the **Expo Go** app and scan the QR code shown in the terminal (or press `a` in the terminal if an Android emulator is running).
   - **iOS:** Open the built-in **Camera** app on your iPhone/iPad and scan the QR code to open in **Expo Go** (or press `i` in the terminal on macOS with Xcode Simulator).

## Verification Commands

```bash
npx expo lint
npx tsc --noEmit
```
