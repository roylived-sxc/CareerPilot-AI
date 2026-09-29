# Phase 4 verification — September 29, 2026

## Changes

- App.tsx: guarded import/analysis/matching operations, visible analysis/matching states, a durable local-save status with retry, draft JD hydration/persistence, and iOS keyboard avoidance around the main scroll/navigation area.
- src/saveQueue.ts (new): serializes writes, coalesces pending snapshots, recovers after failure, and only reports the latest snapshot as saved.
- src/storage.ts: backward-compatible optional draftJD field under the existing careerpilot:v1 key; rejects corrupt draft data without overwriting it.
- src/ResumeScreen.tsx and src/MatchScreen.tsx: busy/disabled states; matching cannot save an obsolete result while another operation is in progress.
- src/ApplicationEditor.tsx: synchronous duplicate-submit guard, shrinkable modal heading, scroll keyboard dismissal, and clears stale score validation errors when editing.
- src/ApplicationsScreen.tsx, src/components.tsx, src/styles.ts: accessible disabled states, larger close/clear touch targets, keyboard-friendly filters, wrapping card heading rows.
- tests/reliability.test.cjs (new): write ordering/coalescing, failure recovery, backward compatibility, corrupted storage and resume/analysis/match score/status/JD round trips.
- tests/fixtures/reliability-resume.docx and tests/fixtures/docx-content/word/document.xml: minimal fictional DOCX extraction fixture and its source.

## Findings and verification

Fixed missing draft persistence, dismissible save errors without retry, excessive queued writes during rapid changes, absent calculation busy states/duplicate guards, cramped modal headings and small clear-search/close targets. Existing scoring, matching catalog, parser protections, Android cache-copy fix, sample data and theme are unchanged.

Browser verification used an isolated localhost:8082 origin so existing localhost:8081 data was not modified. Selected an actual TXT fixture through the picker, analyzed it (65), matched the sample JD (69), saved an application with long title/company text, changed its status to Interview, reloaded, and verified the record, score, status, resume analysis and JD draft persisted. Then imported the DOCX fixture through the picker and analyzed it (65). Short JD validation was exercised. Reviewed 320x720 and 390x844 phone viewports. A fictional Phase 4 Verification Studio record remains only on the isolated test origin.

All 29 unit tests passed, including unchanged Phase 2, Phase 3 and Android-import regression tests. ESLint passed. TypeScript passed.

## Limits

Browser viewport checks do not prove physical Android/iOS keyboard behavior. The user previously confirmed the Android DOCX import fix on a real document at 90/100; Phase 4 retains it. Native PDF parsing remains unsupported with DOCX/TXT guidance. Matching results are recalculated after restart; the JD draft and application scores persist. Unsaved editor forms remain session-only. A process killed before an async write finishes can still lose that pending change; wait for Saved on this device. No authentication, cloud, or AI service was added.
