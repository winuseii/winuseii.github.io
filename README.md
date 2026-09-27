# winuseii.github.io

Portfolio of Vinayak Anilkumar Rajitha. Live at **https://winuseii.github.io**.

A static page, no build step. Content lives in two files:

| File | What it holds |
|---|---|
| `site.json` | Name, headline, education, skills, teams and experience, about, contact links, photo and résumé paths |
| `projects.json` | Main projects only. PATHS adds an entry here when a quest marked as a main project is shipped |

- **Photo:** put an image at `media/avatar.jpg` (a 4:5 portrait crops best). Until then the frame shows a placeholder.
- **Résumé:** put a PDF at `files/resume.pdf` and set `"cv": "files/resume.pdf"` in `site.json`. The button appears on its own.
- **Preview locally:** `python -m http.server 8440`, then open http://localhost:8440.

Fonts: IBM Plex Sans and IBM Plex Mono, bundled under the SIL Open Font License.
