# CampusCrack Mobile Architecture (Phase 1)

## Folder Layout

- `src/app/` — Expo Router file-based routes only:
  - `_layout.tsx` — Root layout loading `Newsreader` and `DM Sans` fonts, `ThemeProvider`, `AuthProvider`, and the auth gate.
  - `(auth)/` — Unauthenticated stack (`login`, `signup`, `forgot-password`, `update-password`).
  - `(tabs)/` — Authenticated bottom tabs (`index` Dashboard, `courses`, `upload`, `tutor`, `library`).
- `src/constants/tokens.ts` — Single source of truth for light/dark brand colours, typography, spacing, radii, and `44px` minimum touch target.
- `src/context/ThemeContext.tsx` — Follows system theme by default with a persisted light/dark override in `AsyncStorage`.
- `src/context/AuthContext.tsx` — Manages Supabase session state, `AppState` foreground token refresh, deep-link handling for `campuscrack://update-password`, and clear sign-out notices when a token refresh fails.
- `src/lib/deviceId.ts` — Generates and persists a random UUID device ID in `expo-secure-store`.
- `src/lib/supabase.ts` — Supabase client using `LargeSecureStore` (AES-256 key in `expo-secure-store`, AES-CTR encrypted session in `AsyncStorage`), `autoRefreshToken: true`, `detectSessionInUrl: false`, and `enforceDeviceLimit()` RPC (`max_devices: 2`).
- `src/lib/api.ts` — Typed `apiFetch` wrapper with `Authorization: Bearer` header, fresh `requestId` UUID on every `POST`, 125 s timeout, safe `GET`-only retries, and typed errors for `401`, `402` (paywall), and `413` (payload too large).
- `src/components/` — Reusable UI primitives (`ScreenContainer`, `ThemeToggleButton`, `FormControls`, `ComingSoonView`).

## Phase 1 Data Boundaries

- Reads directly from Supabase via RLS on `profiles` and `question_sets` (5 most recent).
- Writes are limited to auth (`signIn`, `signUp`, `resetPasswordForEmail`, `updateUser`) and `enforce_device_limit` RPC.
