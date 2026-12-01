# Changelog — Vocabulary & Grammar learning systems

## New files
- `learning.css` — styles for the new screens (reuses existing tokens and card/button/modal classes)
- `learning-core.js` — storage helpers, answer normalisation, browser speech
- `vocab.js` — Vocabulary system
- `grammar.js` — Grammar system
- `teacher-learning.js` — teacher management for both systems
- `data/vocab-data.js` — 16 topics, 240 words, 16 in-context passages
- `data/grammar-data.js` — 33 lessons, 330 questions
- `data/shared-vocabulary.json`, `data/shared-grammar.json` — empty class-wide content files (optional to fill)
- `CHANGELOG.md` (this file)

## Modified files
- `index.html` — added `learning.css`, two sidebar entries (vocabulary, grammar), two page containers, one shared modal, a hidden import input and the new `<script>` tags. Nothing existing was removed or reordered.
- `app.js` — two small additions: `openPage()` hands "vocab"/"grammar" to the new modules; `setTeacherMode()` dispatches a `zoomee:teacher` event. Everything else is unchanged.
- `README.md` — documentation for the new systems.

## Unchanged
`styles.css`, `logo.svg`, `materials.json`, `MATERIALS_GUIDE.md`, `materials/` are byte-identical to the original.

## Features added
Vocabulary: topic library with level/part-of-speech/search filters and per-topic progress; Learn, Flashcards, Matching (4 kinds), Multiple choice (5 kinds), Gap-filling (4 kinds), Spelling (with letter-level feedback) and In-context modes; My Vocabulary; spaced review; progress, accuracy, quiz scores and history.
Grammar: 33 lessons with formula tables, rules, common mistakes and Vietnamese notes; 7 interactive exercise formats; quiz builder with mixed-topic presets, A2/B1, question count, timed/untimed, navigation, scoring, explanations, weak-point suggestions and retry-incorrect; progress with strong/weak topics.
Teacher: add/edit/delete topics, words, lessons and questions of every type with accepted answers and explanations; built-in vs shared vs local labels; export/import JSON; restore deleted or edited built-in items.

## Bugs fixed during testing (in new code)
- Exiting a mode that has a setup screen returned to the library instead of the topic.
- After answering with Enter, focus was lost, so a second Enter did not continue.
- Two redundant ordering "alternatives" removed from grammar data.
