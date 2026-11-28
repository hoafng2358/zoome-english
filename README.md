# Zoomee — Pre-IELTS A2–B1

A small static learning portal built with plain HTML, CSS and JavaScript. It has no framework, external API, database server, CDN or third-party runtime dependency. It is suitable for GitHub Pages.

## Files

- `index.html` — page structure
- `styles.css` — responsive UI
- `app.js` — navigation, upload library, previews and progress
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
