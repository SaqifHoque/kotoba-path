# Subject study record

The kanji/word explorer now shows **My study record** for the selected canonical
subject. It replaces the previous single lowest-stage label with separate meaning
and reading evidence. Dictionary radicals have a meaning track only.

## What the record means

Introduced items show the saved introduction date, current stage and due date for
each supported skill, plus exact scheduled-check/correct/miss counters. Each
skill's percentage uses its own saved checks. Zero-check skills explicitly say
that no scheduled checks have been recorded; they do not display a misleading 0%
score. The total sums question checks across the supported skills, not sessions
or unique subjects.

A skill due at or before now is **Due now**. Future dates are **Upcoming**. Burned
skills have no further scheduled date and still retain their saved lifetime
counters. Due status refreshes about every ten seconds; dates use the device's
timezone. Meaning and reading can have different stages and schedules.

These are saved lifetime typed-course counters, including imported progress. They
are separate from reading-path self-ratings, recent history and predictions of
retention. The panel does not fabricate past events from counters. Extra practice
keeps its existing non-writing behavior.

An unintroduced item says that its review clocks have not started. Browsing, or
having a saved meaning synonym, does not introduce it, unlock it or create a
record. Unsupported skills and missing catalog identities are never invented.

## Exact-subject queue

**View this subject’s queue** opens Review's queue preview with an exact catalog
subject filter and the **All scheduled** window. A kanji 人 and a vocabulary word
人 have different IDs and remain separate, even though their visible text is the
same. The focus banner names both the glyph and item kind. Other kind, skill,
window and text filters continue to apply.

**Show all subjects** removes just the exact-subject focus. **Clear filters**
restores the ordinary due-now queue. Focus is transient and account-scoped;
confirmed imports and reloads clear it. The link moves into Review; existing
queue/explorer return behavior remains in place.

The queue includes only active scheduled tracks, so a fully Burned subject has no
rows and cannot launch a premature review. Starting from a focused queue reuses
the existing due-only subject/skill batch scopes. Its label identifies the subject.
A successful check updates the ordinary scheduled track/history; returning to the
explorer shows the new counters. Upcoming counterparts and other subjects stay
untouched.

## Saving and account boundaries

The record service requires ready progress and a stable account, resolves current
canonical subjects, and refreshes cached views when profile state, catalog,
identity or the time bucket changes. Imports and synchronized updates therefore
replace displayed evidence without making a new write. Loading/account changes
withhold the record. The device-only demo uses the same saved counters.

This feature adds no backend/schema/API/dependency/storage-key/export-format,
SRS interval, mastery rule or quest event. Browsing and focusing a queue make no
progress/history writes. Existing notes, synonyms, introduction records and
unlocked levels are preserved.

## Review and verification

Six focused commits cover the pure evidence model, guarded service, record UI,
explorer/exact-queue integration, regression validation and this guide. The PR
builds on the open #51 branch, which already contains merged #52, so its diff is
limited to the subject-record feature.

From frontend:

```sh
npm run test:subject-record
npm run test:engines
npm run build
npm run build:demo
```

The new regression suite covers independent stages/statuses, the due boundary,
Burned and unsupported skills, zero/no-record evidence, immutable counters, exact
ID focus, focused scope isolation, account/loading guards and import/catalog
refresh. It exercises the actual record and queue services with injected profile
boundaries as well as the pure models.

All 30 frontend engine suites, 32 existing backend tests and production/demo builds
passed locally (initial bundle about 688 kB, within existing budgets).
Desktop Chrome → real API → isolated H2 verified separate stages/dates/percentages,
zero-check evidence, meaning-only radicals, unintroduced aliases, fully Burned
subjects, exact kanji/word focus and clearing focus. Server state, history and
device storage remained identical through record/queue browsing.

One actual scheduled meaning answer produced exactly one history event, preserved
the reading and other subjects, and refreshed the record to the new stage/counts.
Reload retained the saved evidence; import cleared focused queue state without
inventing history. At 390px, stacked skill cards and exact queue links worked
without horizontal overflow. Empty-profile and device-only demo checks passed,
with no runtime errors.
