# CareerPilot AI

**Improve. Match. Track.** A local-first Expo + React Native + TypeScript MVP for a more organized career search.

## Run

Use Node **24 LTS** (or a compatible Node 22.13+ runtime).

```sh
npm install
npm start
```

Scan the QR code using Expo Go compatible with **Expo SDK 57**, or use an Android/iOS development build. The phone and computer need to be on the same network. `npm run android` requires an Android emulator; the iOS simulator requires macOS. For a browser preview, run `npm run web`.

On Codex desktop, the launcher automatically uses its bundled modern Node runtime if the system Node is too old. Elsewhere, upgrade Node or set `CAREERPILOT_NODE` to the absolute path of a compatible Node executable.

## Demo journey

1. **Resume:** select a PDF, DOCX, or TXT file (up to 10 MB), or choose **Try a sample resume**. Explore the demo score and improvement suggestions.
2. **Match:** choose **Use sample** or paste at least 40 characters of a job description, then **Match Resume**.
3. **Save as application:** enter company and role. The demo match score and job description are carried into the editable record; notes identify the score as illustrative.
4. **Applications:** search, filter, view, edit, change status, or delete after confirmation. All seven requested statuses are supported.
5. Reload to verify local persistence. Home statistics reflect your saved records.

The first launch seeds six fictional example applications using familiar company names. They are demonstration records, not verified job openings. Resume analysis and matching are fixed, clearly labeled demo results. Uploaded documents are **not parsed**. The app retains only resume filename, size, and selection date; picker cache files are not treated as durable document storage. Suggestions always require honest evidence of skills and achievements.

## Local data

AsyncStorage stores applications and resume metadata under `careerpilot:v1` (browser local storage on web). There is no authentication, cloud database, paid API, AI API, or analytics service. Data is not encrypted and is specific to the device/browser origin. Clearing app data removes it. An unreadable storage record produces a retry screen instead of overwriting saved data. Draft job descriptions and unsaved form edits are session-only.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run format:check
npm run export
```

`export` builds Android and iOS Hermes bundles plus web output under ignored `dist/`. It does not create an APK/IPA or prove execution on a physical device.

## Structure

- `App.tsx`: state, persistence orchestration, four bottom tabs, document selection.
- `src/*Screen.tsx`: Home, Resume, Match, Applications.
- `src/ApplicationEditor.tsx`: validated create/edit/status/delete form.
- `src/model.ts`: data types, seed data, validation, statistics.
- `src/storage.ts`: versioned local storage with validation.
- `src/components.tsx`, `src/shared.tsx`, `src/styles.ts`, `src/theme.ts`: reusable interface and visual system.
- `tests/model.test.cjs`: validation, statistics, and corruption protection tests.

Expo Router routes live in `src/app/`. The custom bottom-tab shell preserves resume and matching state in the root layout, with browser URLs and native navigation handled by Expo Router.

Dependency audit currently reports moderate advisories inherited through Expo's Xcode tooling and its transitive `uuid` package. There are no high or critical findings. No forced Expo downgrade has been applied.
