# Word-in-sentence practice

Library → **Open word-in-sentence practice** offers a searchable picker of word
sentences. Eligible vocabulary in the explorer also offers **Practise this word
in a sentence**. A round asks for the highlighted whole word's kana reading.

## Content boundaries

The feature reuses original sentences/translations from `WORD_CONTEXTS` and current
canonical typed-course vocabulary. It generates no sentences, translations,
grammar explanations or full-sentence kana guides. The current catalog offers 31
eligible multi-character words.

A prompt requires one exact occurrence of its target, a single normalized reading
across available catalog entries for that written word, and no additional kanji
outside the target. Missing examples, unsupported readings, ambiguous catalog
readings and repeated/absent targets are excluded. Single-character entries need
separately authored sentence readings and are excluded from this feature. Existing
starter reading practice keeps its own authored targets and comprehension checks.

Picker search matches written words, English meanings and kana, normalizing width,
case and katakana/hiragana. Twelve words show initially, with explicit more controls
and a no-match state. Unintroduced words can be practised without joining the
scheduled course or unlocking prerequisites.

## Recall and help evidence

The existing whole-word checker grades the target reading. The optional shared
romaji-to-kana control works as in other answer fields. Literal wrong-script
retries stay unscored. Each round preserves its first actual checked result;
checking twice or opening help afterwards cannot replace it.

Before checking, accepted readings, sentence translation and audio are hidden.
**Show word reading**, **Show sentence meaning** and **Look up practice word** are
explicit support choices. Opening any of them before the first result marks that
result as supported. This describes in-round help only; it makes no claim about
what the learner previously browsed or knew.

After checking/revealing, the reading, gloss, original translation and existing
word audio are available. Reveal records an incorrect practice answer. Finish
without answering reports one unanswered question rather than awarding a score.
Repeat starts a fresh local round. Choosing a different word replaces the open
word-sentence round, as explained at the explorer entry point.

## Sessions and navigation

Pause returns to the source study screen. Learn/Today open-session controls resume
the same round and draft. Opening the same unfinished word from the explorer
resumes it rather than discarding its draft or result. A completed round can be
repeated explicitly.

Explorer lookup preserves the draft/result and help evidence. If practice began
in the explorer, returning restores that original word and its parent screen,
including after nested lookups. Reopening practice from its own lookup keeps the
original return target. Word audio stops on navigation, finish, restart and word
changes through the existing audio lifecycle.

Account/loading guards withhold actions. Account changes and confirmed progress
imports clear transient rounds, queries and resume state. Catalog replacement also
closes an old round rather than grading against stale content. Reload closes the
round while saved learning progress remains intact. The device-only demo works
with the same prompts and rules.

Practice writes no progress, introduction record, due date, stage, history/outbox
event, quest credit or storage key. There are no new APIs, backend/schema changes,
dependencies or export fields. Existing scheduled reviews and starter reading
sessions keep their current behavior.

## Review and verification

Six commits cover the content/round model, guarded service, UI, navigation,
regression validation and documentation. This PR is stacked on open #53, preserving
a feature-only diff.

From frontend:

```sh
npm run test:word-sentence
npm run test:engines
npm run build
npm run build:demo
```

The new suite exercises canonical/authored selection, ambiguity/single-character/
reading/target/extra-kanji exclusions, search normalization, retries, first results,
reveal, help timing, early finish, actual service lifecycle, same-word resume,
invalid-word preservation and account/loading/catalog/import guards.

All 31 frontend engine suites, 32 existing backend tests and production/demo builds
passed locally (initial bundle about 706 kB, within existing budgets).
Desktop Chrome → real API → isolated H2 verified 12/24 picker pagination, kana/meaning
search, hidden reading/translation/audio, literal retries, romaji grading,
draft/open-session resume, first-result resume, support flags, reveal and honest
early finish. Server state, history and device storage remained exactly unchanged,
including after practising an unintroduced word.

Explorer-origin/nested lookup returns, pre-answer lookup support and import reset
also passed. At 390px, editing/Enter, empty-profile practice, reload closure and no
horizontal overflow passed. The device-only demo passed with browser API requests
blocked and unchanged device storage. No browser runtime errors occurred.
