# MVP verification

## Blue visual refresh — September 28, 2026

- Restyled the existing screens, navigation, forms, score displays, and status indicators; no storage migration, backend, authentication, or API integration.
- Home now presents Saved, Applied, Interviews, and Offers, with four quick actions and dates on recent applications.
- TypeScript, ESLint, and all 3 existing domain tests pass after the redesign.
- Expo web development server launches successfully at `http://localhost:8081`; browser console reported no errors during the final check.
- Inspected 320, 390, and 430-pixel phone layouts and the 1280-pixel browser layout.
- Verified existing saved applications and resume metadata remain visible; exercised search, opening/canceling the edit dialog, tab navigation, and the demo matching results.
- New screenshots: `screenshots/blue-mobile-home.png` and `screenshots/blue-desktop-home.png`.
- These are browser viewport checks; physical Android/iOS execution remains unverified.

## Original MVP checks

Verified on September 27, 2026 with Expo SDK 57 and the bundled Node 24 runtime.

- TypeScript: passed (`npm run typecheck`).
- ESLint: passed without warnings (`npm run lint`).
- Formatting: passed (`npm run format:check`).
- Domain tests: 3 passed (`npm test`). Covers pipeline statistics, invalid form values, and stored-record validation.
- Expo dependency compatibility: passed (`expo install --check`).
- Production exports: Android Hermes, iOS Hermes, and web all passed (`npm run export`).
- Development server: launched successfully at `http://localhost:8081`.

Browser interaction checks:

- Selected the sample resume and a real local TXT fixture through the file picker.
- Confirmed empty job descriptions and incomplete application forms show validation errors.
- Ran the demo match, carried the score and job description into an application, and saved it.
- Edited the new application's status to Interview and verified updated dashboard counts.
- Reloaded the app and confirmed the saved record, status, and resume metadata persisted.
- Searched by company and filtered applications by status.
- Inspected phone (390 × 844) and wide (1280 × 980) layouts; fixed the phone heading overflow.

Preview data includes one additional fictional Acme Studio record created during these checks. New installations still start with the six seed records defined in `src/model.ts`.

Screenshots are in `screenshots/`. Physical Android/iOS execution has not been tested; native exports validate bundling, not on-device behavior. Analysis and match outputs are intentionally fixed demo fixtures, not actual document assessments.
