# Romaji reading input

Reading-answer fields now offer **Convert romaji to kana**, enabled by default.
Type romaji such as `hito` or `nin`, or continue using a Japanese keyboard.
Conversion happens when leaving the answer field or pressing Enter, before the
ordinary answer check. It is deliberately a complete-input conversion, not live
replacement while each syllable is being typed.

## Where it works

- scheduled typed reviews;
- mistake practice, including rounds started from Trouble spots;
- guided chapter reading checks;
- sentence reading practice;
- Forge lesson and extra-practice reading checks;
- reading-path vocabulary/word-reading checks.

English meaning fields pass through unchanged and do not show the toggle. Search,
personal notes, synonyms, account fields and other text inputs are unaffected.
The toggle is shared across reading screens for this page instance and resets to
enabled on reload. It writes no preference to storage or the saved profile.

## Typing and grading

The pinned WanaKana 5.3.1 converter handles complete romaji runs. Lowercase maps to
hiragana, uppercase to katakana. Existing kana, kanji and other non-romaji text
are preserved. A terminal `n` becomes ん; terminal `nn` also commits one nasal.
Doubled consonants and small-kana combinations use the dependency's mappings.

Conversion is transliteration, not answer correction: it does not inspect the
prompt, catalog readings or accepted answers. Misspelled input can still produce
an incorrect kana reading. A pronunciation spelling is not automatically changed
to the word's conventional kana spelling. Turn conversion off to retain literal
input; existing raw-romaji/other-script retries remain unscored when applicable.

The existing checkers still grade kana, with their existing normalization and
accepted readings. Scheduled typed reviews record one answer at Check/Enter;
Continue does not rescore. Reading-path vocabulary still saves when its rating is
chosen. Guided introductions, sentence/extra practice and correction results keep
their existing evidence and persistence rules.

The Angular form adapter updates displayed text and the bound draft together.
Programmatically restored drafts are not silently converted. Disabled/read-only
controls do not publish edits. Input events during native IME composition are
buffered; composition completion publishes the committed text. Enter during an
active composition does not finalize romaji. Native kana is not transliterated
back through romaji. Final conversion retains a bounded caret/selection.

Keyboard autocorrection, capitalization and spellcheck are disabled in answer
fields to reduce unwanted mobile changes. The checkbox is labelled and its help
is connected to the corresponding reading field.

## Boundaries and dependency

No SRS, history, quest, grading, API, backend, database, export version or storage
format changes are introduced. Changing the assistance toggle does not score an
answer or save progress. No text is sent to a conversion service: WanaKana runs
inside the client bundle.

Primary API references: [WanaKana documentation](https://wanakana.com/) and
[the upstream project](https://github.com/WaniKani/WanaKana). The dependency is
pinned in package.json/lockfile; its MIT notice is listed in
[third-party notices](../THIRD_PARTY_NOTICES.md) and copied in full to `licenses/wanakana/LICENSE` in both built app variants.

## Review and checks

Six commits separate the converter/dependency, Angular controls, typed reviews,
learning/practice integration, regression validation, and documentation.

From frontend:

```sh
npm run test:kana-input
npm run test:engines
npm run build
npm run build:demo
```

The new regression suite exercises the actual Angular adapter with injected DOM
boundaries as well as pure conversion: complete words, terminal n/nn, kana cases,
small kana, selections, native composition, DOM/model agreement, Enter/blur,
literal mode, restored drafts and disabled/read-only controls. It confirms the
existing checker still rejects raw romaji when conversion is disabled and scores
the converted kana by its ordinary rules.

All 28 frontend engine suites, 32 existing backend tests and production/demo builds
passed locally (initial bundle about 666 kB, within the existing budgets).
Desktop Chrome → real API → isolated H2 verified all six input surfaces. Four
scheduled typed checks produced exactly four history events and one increment per
track. Disabled literal-romaji retries produced no state/history change. English
meaning checks stayed literal.

Vocabulary reading checks remained unsaved until the existing rating action.
Sentence/Forge extra practice and mobile correction checks left saved state and
history unchanged; sentence/correction device storage was also identical. Browser
composition-event tests preserved committed katakana and withheld partial IME text.
Guided reading accepted committed romaji and shared the toggle with other screens.
At 390px, editing, final-n conversion and reload reset passed with no horizontal
overflow. Device-only demo checks passed with no browser runtime errors.
The complete MIT license was fetched successfully from the built static app and
is present in both production/demo outputs.
