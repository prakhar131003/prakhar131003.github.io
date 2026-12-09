# Prakhar Mishra Portfolio

A fast, dependency-free portfolio page: plain HTML, CSS and JavaScript,
with a moving celestial (starfield) background. Built to drop straight
onto **GitHub Pages**: no build step, no framework, nothing to install.

## What's on the page

One continuous scroll through large panels, each with its own colour
tint. Scrolling feels like moving between pages, and the sky tint and
nav highlight shift as each panel arrives:

1. **Home**: photo, name, role and bio, with large **Technologies** /
   **Projects** buttons and smaller **Email / LinkedIn / GitHub** buttons
2. **Technologies**: Python, JavaScript, TypeScript, React, HTML/CSS,
   FastAPI, MongoDB, SQLite, LangChain, LangGraph, PEFT (LoRA, QLoRA)
3. **Projects**: detailed write-ups of EasyVidGen, VaultLLM,
   GSTInvoicer and AI Form Fill, each with a single **View on GitHub**
   button (no demo buttons)
4. **Contact**: email, LinkedIn and GitHub

The button in the nav switches between **night** (stars, moon, nebula)
and **day** (sun with rotating rays and drifting clouds); the choice
is remembered in `localStorage`.

## Editing the content

Everything lives in **`index.html`**. Panels are `<section>` elements
with a `data-theme` attribute (`home`, `tech`, `projects`). That value
drives the background tint via `assets/js/script.js`. To tweak things:

| What | Where |
| --- | --- |
| Name, role, bio, photo | Hero section at the top of `index.html` |
| Email, LinkedIn, GitHub | Hero buttons **and** Contact section |
| Technology cards | Technologies section: copy a card to add one (use a `<span class="tech-mono">XX</span>` tile if there's no Devicon icon) |
| Projects | Projects section: copy a whole `<article class="project-item">` |
| Colours per panel | `.panel-home / .panel-tech / .panel-projects` in `assets/css/style.css` (day variants next to them) |

Optional project screenshots: add
`<img class="project-image" src="assets/your-shot.jpg" alt="..." />`
just below a project's `project-head` div.

## Run it locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works (`npx serve .`, VS Code Live Server, etc.).

## Publish on GitHub Pages

1. Create a repository (name it `your-username.github.io` to publish at
   `https://your-username.github.io/`, or any name for a project site).
2. Push these files to the `main` branch:

   ```bash
   git init
   git add .
   git commit -m "Add portfolio"
   git branch -M main
   git remote add origin https://github.com/your-username/your-repo.git
   git push -u origin main
   ```

3. In the repo, go to **Settings → Pages → Build and deployment →
   Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. Wait a minute, your site is live at the URL shown on that page.

All paths in the page are relative, so it works both at a user site
(`username.github.io`) and a project site (`username.github.io/repo/`).

## Notes

- Every icon and image is stored locally (`assets/icons/`,
  `assets/img/avatar.png`, plus inline SVGs in the HTML), so the
  page loads nothing from a CDN and keeps working even if an
  external link goes dead. The only outbound links are the GitHub,
  LinkedIn and email navigation links themselves.
- The starfield pauses when the tab is hidden and stays still for
  visitors who prefer reduced motion.
- Colours are CSS variables at the top of `assets/css/style.css`:
  tweak `--accent` etc. to re-theme.
