# Into The Haunted Land Press Kit

Static press kit for GitHub Pages.

Open `index.html` locally or publish this repository with GitHub Pages from the repository root.

The [Traditional Chinese game design Wiki](wiki/index.html) is served at `wiki/`. To update it, sync the GDD in the Unity project, then copy the contents of `Documentation/Wiki/dist/` into `wiki/`.

Editable page text lives in language folders. Current Traditional Chinese content lives in `content/zh-TW/`:

- `content/zh-TW/pitch.md`
- `content/zh-TW/upper-title.md`
- `content/zh-TW/upper-text.md`
- `content/zh-TW/mid-title.md`
- `content/zh-TW/mid-text.md`
- `content/zh-TW/youtube-url.md`
- `content/zh-TW/factsheet.json`

To add another language, create a folder such as `content/en/` or `content/ja/` with the same file names. Missing files fall back to `content/zh-TW/`.

The page supports basic Markdown: headings, paragraphs, `**bold**`, `*italic*`, links, inline code, and bullet lists.

Images in `assets/logoandkey` are loaded automatically into the "Logos and key art" horizontal scroll section on GitHub Pages. Card labels are generated from the image file names.

Images in `assets/screenshots` are loaded automatically into the "Screenshots" grid on GitHub Pages.
