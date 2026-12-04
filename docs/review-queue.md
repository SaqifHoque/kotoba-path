# Typed review queue preview

Review → **Preview typed queue** shows active meaning and reading tracks from the
saved typed-course schedule. It is separate from the reading-path kanji and
vocabulary queues. Browsing does not record attempts or change review dates.

## Preview and filters

The default view shows due questions. Choose **Due now and next 24 hours** or
**All scheduled** to inspect upcoming work as well. Due-now includes overdue work;
the 24-hour window includes its endpoint. It is an elapsed-time window, not the
next local calendar day. Dates use the device timezone; counts refresh about every
ten seconds while open.

Meaning/reading are separate questions, with their own stage and due date. Burned
skills, missing catalog subjects, unintroduced subjects and unsupported reading
tracks are excluded. Counts describe questions, not unique subjects. Rows are
oldest first, retaining catalog/skill order on tied dates to match the scheduler.
The screen distinguishes an empty schedule from filters with no matches.

Filter by item type, skill and schedule window. Search matches canonical text,
meaning and readings, with case/width and katakana/hiragana normalization. All
search tokens must match. Accepted readings, English answers and personal notes
are not displayed in preview rows. **Explore item …** deliberately opens the
existing learning support; returning preserves filters, pagination, focus and
scroll when the original row still exists. Twenty rows show at a time.

## Starting a selected batch

Choose a batch limit of 10, 20 or 40 and **Start a new matching batch**. Starting
recalculates the current match set and requires at least one due question. A
future-only/no-match selection leaves any existing typed batch intact. The UI
explains that starting a new batch replaces an open typed batch, while already
checked answers remain saved and unanswered tracks remain due.

Only matching questions that are due can enter the batch. Skill filtering happens
before the limit: ten reading questions means up to ten readings, not five
meaning/reading pairs. Subject/skill scopes are copied into the session. A
reading-only batch cannot bring its meaning counterpart forward or score it.

The scope contains the selected subjects (including upcoming subjects within the
chosen preview) and selected skill. **Start next batch** and the ten-question
continuation keep that subject/skill scope, taking only currently due work. The
scope is a snapshot, not a continuously rerun text search or rolling time-window
filter. Reopen preview and start a new matching batch to select newly matching
subjects. The next scheduled date in an empty scoped batch respects both subjects
and skills, so an earlier unrelated meaning/word date does not appear.

Scheduled checking still saves once, with the existing stale-track protections.
Format retries remain unscored; continuing and early finish do not score unanswered
questions. Existing chapter scopes without a skill restriction still include both
eligible skills. Mistake practice continues to use the actual scored outcomes.

## Return paths and account boundaries

Selected batches pause/return to queue preview. Review/Today open sessions resume
the same typed batch and draft. Starting an ordinary/chapter batch restores its
ordinary Review return path. Opening the explorer from queue preview and returning
preserves the row's context.

Filters, pagination and batch choice stay in this page instance. Ready/account
guards protect previews and launches; account changes reset queue state. Confirmed
imports clear queue filters and review sessions. Reload clears transient sessions
and filters while saved schedules remain available. The device-only demo uses the
same queue rules.

No backend, schema, API, export format, storage key, grading, SRS interval or quest
rule is added or changed. Reading-only scheduled reviews use the existing review
and history write path; browsing and batch selection themselves make no writes.

## Review and verification

Six commits separate the queue model, skill-safe selection/session service, preview
UI, navigation, regression tests and documentation. This PR is stacked on #51 while
that input PR is open, so the diff and commit list isolate this feature.

From frontend:

```sh
npm run test:review-queue
npm run test:engines
npm run build
npm run build:demo
```

The regression suite covers due/24-hour boundaries, canonical independent tracks,
Burned/missing/unsupported exclusions, normalized search, preview/scheduler order,
filter-before-limit, scope copies, skill-safe continuation, no-due preservation,
account/loading/import resets and unchanged input data. Actual tab services are
exercised with injected account/profile boundaries.

All 29 frontend engine suites, 32 existing backend tests and production/demo builds
passed locally (initial bundle about 681 kB, within existing budgets).
Desktop Chrome → real API → isolated H2 verified exact due/upcoming counts, hidden
answers, normalized search, explorer filter/focus return and unchanged server
state/history/device storage while previewing.

A reading-only selection and continuation produced exactly two scored reading
tracks and two history events, preserving all meaning/future/unselected tracks.
The next scoped date ignored earlier meaning and unrelated-word dates. A
future-only selection could not replace an open three-question batch. Quest
shortcuts still opened all review queues; import cleared filters and sessions.

390px Chrome verified 20/30 pagination, skill filtering before a ten-question limit,
honest early finish without writes, reload reset and no horizontal overflow.
Empty-profile and device-only demo previews also passed, with no runtime errors.

The explorer’s [subject study record](subject-study-record.md) shows independent skill evidence and opens an exact-subject queue, keeping identically written kanji and words separate.
