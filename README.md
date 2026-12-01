# Zoomee — Pre-IELTS A2–B1

A small static learning portal built with plain HTML, CSS and JavaScript. It has no framework, external API, database server, CDN or third-party runtime dependency. It is suitable for GitHub Pages.

## Files

- `index.html` — page structure
- `styles.css` — responsive UI
- `app.js` — navigation, upload library, previews and progress
- `learning.css` — styles for the Vocabulary and Grammar systems (reuses the existing design tokens)
- `learning-core.js` — shared helpers: storage, answer normalisation, speech
- `vocab.js` — Vocabulary learning system (7 modes, My Vocabulary, spaced review, progress)
- `grammar.js` — Grammar learning system (lessons, 7 exercise formats, quizzes, progress)
- `teacher-learning.js` — teacher tools for both systems
- `data/vocab-data.js`, `data/grammar-data.js` — built-in content (edit these to add words, lessons and questions)
- `data/shared-vocabulary.json`, `data/shared-grammar.json` — optional class-wide teacher content (empty by default)
- `logo.svg` — Zoomee logo / favicon
- `materials.json` — manifest for materials published to all students
- `MATERIALS_GUIDE.md` — how to publish shared class materials through the GitHub repository

## Publish on GitHub Pages

1. Create a new GitHub repository, for example `zoomee`.
2. Extract the ZIP, then upload the contents of `zoomee-site/` to the repository root (not the `zoomee-site` folder itself). Keep `index.html`, `styles.css`, `app.js`, `logo.svg` and `materials.json` together at the root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish, then open the URL shown in the Pages settings.

## Teacher uploads and storage limitation

- Turn on **chế độ giáo viên** in the top bar to add or remove materials.
- Files are stored in the browser's IndexedDB on the device where they were uploaded.
- PDFs, audio, video, images and text files can be previewed in the page. Office files can be downloaded and opened with a compatible app.
- Files added through the in-page upload form are local to the teacher's browser. They do **not** automatically sync to students.
- For class-wide shared resources, add files to a `materials/` folder in the repository and list them in `materials.json`. Zoomee loads this manifest for every visitor. See `MATERIALS_GUIDE.md` for the exact format. This uses GitHub itself, not another hosting or storage service.
- To move a local library between browsers, turn on teacher mode and use `sao lưu` / `nhập thư viện`. The backup can become large because it includes the uploaded files.
- Clearing the browser's site data can remove the local library. Export backups regularly.
- Teacher mode is a convenience toggle, not a secure login or permission system. Anyone who can open the site can switch it on in this static version.

## Accepted file types

PDF, DOC, DOCX, PPT, PPTX, MP3, WAV, M4A, OGG, MP4, WEBM, PNG, JPG, JPEG, WEBP and TXT. The upload form recommends keeping each file under 30 MB.

## Vocabulary and Grammar systems

Two interactive learning systems live in the sidebar under **luyện tập thêm**.

- **Vocabulary** — 16 topics, 240 A2–B1 words with IPA, Vietnamese meaning, definition, example, collocations, synonyms and word forms. Modes: Learn, Flashcards, Matching, Multiple choice, Gap-filling, Spelling and In-context reading. Students can save words to *My Vocabulary*; wrong answers come back sooner (simple spaced review: 1 → 2 → 4 → 7 → 14 days).
- **Grammar** — 33 lessons in 6 categories, each with explanation, formulas, rules, common mistakes, examples and 10 interactive questions (multiple choice, fill-in, completion, transformation, ordering, error correction, matching). A quiz builder supports mixed topics, A2/B1, 5–30 questions, timed or untimed, and shows scores, answers and explanations.
- Answers are checked locally against stored answer keys. This is **not** AI marking: typed answers ignore capitals, final punctuation, extra spaces and contractions (don't = do not), and teachers can list every accepted answer.
- Progress is stored in this browser (`zoomee-vocab-progress`, `zoomee-grammar-progress` in localStorage).

### Where content comes from

| Label | Source | Visible to |
| --- | --- | --- |
| *có sẵn* (built-in) | `data/vocab-data.js`, `data/grammar-data.js` | everyone |
| *dùng chung* (shared) | `data/shared-vocabulary.json`, `data/shared-grammar.json` in the repository | everyone |
| *giáo viên · máy này* (local) | added or edited in teacher mode, saved in this browser | this browser only |

In teacher mode each system has a **quản lý (giáo viên)** tab: add/edit/delete topics, words, lessons and every question type with answer keys and explanations. Built-in items can be edited or deleted too; the original is kept and can be restored (↺). To share your content with the whole class, press **xuất nội dung**, then put the downloaded JSON file in `data/` under the name shown above and upload it to GitHub.

### Adding built-in content by hand

- Vocabulary: add one line to a topic in `data/vocab-data.js`: `word | part of speech | IPA | Vietnamese | definition | example | collocations (;) | synonyms (;) | word forms | A2 or B1`. Keep the headword inside the example sentence so gap-fill works.
- Grammar: copy a `L(...)` lesson block in `data/grammar-data.js` and use the helpers `mc`, `fl`, `cp`, `tr`, `od`, `er`, `mt` (documented at the top of the file).
