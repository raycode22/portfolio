# Portfolio template guide

Use this guide to turn this Astro portfolio into your own site. Start with the shared content, then follow the page from top to bottom. Paths below are relative to the project folder containing `package.json`.

**On this page:** [Setup](#setup) · [Identity](#identity) · [Navigation](#navigation) · [Hero](#hero) · [Projects](#projects) · [About](#about) · [Contact](#contact) · [Footer](#footer) · [Design and assets](#design-and-assets) · [Metadata and language](#metadata-and-language) · [Adding a section](#adding-a-section) · [Publishing](#publishing) · [Troubleshooting](#troubleshooting)

## Setup

1. Open the project folder in VS Code. Use Node.js 24 LTS and npm 10 or newer.
2. In **Terminal → New Terminal**, run:

```bash
npm ci
npm run dev
```

3. Open the local URL Astro prints, usually `http://localhost:4321/`. Save changes to see them in the browser. Stop the server with `Ctrl+C`.

Edit `src/` and `public/`, not `dist/`: the build replaces `dist/`. In `.astro` files, the area between `---` markers contains imports and setup; the markup below controls the page. Use **Ctrl+Shift+F** (macOS: **Cmd+Shift+F**) to find text across files.

| Change | Start here |
| --- | --- |
| Shared identity, text, lists and projects | [src/data/portfolio.ts](../src/data/portfolio.ts) |
| Home section order, headings, About and Contact | [src/pages/index.astro](../src/pages/index.astro) |
| Shared navigation, metadata and footer | [src/layouts/BaseLayout.astro](../src/layouts/BaseLayout.astro), [src/components/Header.astro](../src/components/Header.astro) |
| Colors, spacing, breakpoints and animation styles | [src/styles/global.css](../src/styles/global.css) |
| Menu, theme, hero, queue, dialogs and form behavior | [src/scripts/portfolio.js](../src/scripts/portfolio.js) |

## Identity

Edit the `portfolio` object in [portfolio.ts](../src/data/portfolio.ts). Replace values inside quotes and keep the property names and commas.

| Field | Used for |
| --- | --- |
| `name`, `brand` | Name and initials in hero, navigation labels and social metadata. The logo is a separate image. |
| `title` | Footer role, home description, structured data and profile download |
| `email` | Contact link, email draft recipient, structured data and profile download |
| `location` | Hero, Contact and profile download |
| `heroHeadline`, `heroSubheadline`, `heroSummary` | Hero heading and supporting sentence |
| `bio` | About paragraph, structured data and profile download |
| `socials` | Contact buttons and their order |

**Finish the rebrand:** the home and fallback titles use the shared `portfolio.name` and `portfolio.brand` values. Replace the current identity in [portfolio.ts](../src/data/portfolio.ts), then search `src/` and `README.md` for the previous name and brand before publishing.

## Navigation

Edit [Header.astro](../src/components/Header.astro). It is shared across both pages.

- **Logo:** replace [public/brand.svg](../public/brand.svg), used by the shared header and footer. Keep the SVG square for the current 42 × 42 pixel layout. The CSS inverts the logo in dark theme; remove or adapt that rule in [global.css](../src/styles/global.css) if your replacement uses colors that should not be inverted.
- **Links:** edit both `.desktop-nav` and `.mobile-nav`. The mobile numbers are manual. Current targets are `#home`, `#projects`, `#about` and `#contact`. Visible labels can change without changing IDs.
- **Get in touch:** edit `.header-cta`. Use `href={assetBase + '#contact'}` to reach the home section from the gallery, or `href={assetBase + 'projects/'}` for the gallery page.
- **Mobile and theme controls:** keep `aria-controls="mobile-nav"` paired with `id="mobile-nav"`. Desktop navigation switches to the mobile menu at 680px. If changing button wording, update accessible labels in [portfolio.js](../src/scripts/portfolio.js).

Test every navigation link from `/` and `/projects/`; a bare `#about` on the gallery would target the wrong page.

## Hero

Use [portfolio.ts](../src/data/portfolio.ts) for the main headline and summary. In [Hero.astro](../src/components/Hero.astro), edit panel titles, subtitles, descriptions, “Explore” actions, the interaction hint and “Selected work” link. Keep the `data-hero-side` values `development` and `automation`: script and CSS hooks rely on them.

### Replace illustrations

1. Export each character on a matching square canvas with transparent space. The current image markup declares 1500 × 1500 dimensions. Keep the characters aligned around their shared center line.
2. Replace [hero-human-original.svg](../public/images/hero-human-original.svg) and [hero-robot-original.svg](../public/images/hero-robot-original.svg). If filenames change, update [Hero.astro](../src/components/Hero.astro) and the image preload in [BaseLayout.astro](../src/layouts/BaseLayout.astro).
3. Adjust `.hero-character--human` and `.hero-character--robot` in [global.css](../src/styles/global.css), including mobile overrides near the end. Keep the human above the robot in `.hero-art-layer`, and the artwork above `.ghost-code` and `.ghost-workflow`. Keep `pointer-events: none` on the artwork so the panel buttons stay usable.

### Customize animations

| Change | Where |
| --- | --- |
| Typewriter text | Replace the `developmentCode` string in `Hero.astro`. It is displayed, not executed. Change `.ghost-code-title` separately. Escape literal backticks and `${` in the template string. |
| Typewriter pace | In `typeNextCharacter` in [portfolio.js](../src/scripts/portfolio.js), durations are milliseconds: 27 typing, 16 erasing, 95 newline, 1100 full-text pause and 320 empty pause. |
| Workflow nodes | In `Hero.astro`, `workflowNodes` holds names, labels, positions and icon paths. `workflowRoutes` holds connector paths. |
| Workflow layout | After moving a node, update route endpoints and the `.workflow-port` coordinate pairs too. The SVG viewBox is `0 0 440 192`. |
| Workflow timing | In `global.css`, adjust `workflow-flow`, `workflow-travel`, `workflow-receive` and `--phase`; keep route travel and receive timing coordinated. |

Check hover, keyboard focus, tap to pin or unpin, and Escape to reset. With reduced motion enabled, the text and artwork should remain readable without animation.

## Projects

The home queue and `/projects/` gallery both read `projects` from [portfolio.ts](../src/data/portfolio.ts). **Entries `04` and `05` currently repeat Sunday Supply.** Replace or remove the duplicate before publishing.

### Add or replace a project

1. Add an optimized 3:2 image, preferably 1200 × 800 WebP, to [public/images/](../public/images/).
2. Add an object like this inside the `projects` array. Use the actual image filename and an unused number. Retain a number when replacing a project to preserve its links.

```ts
{
  number: "06",
  title: "Harbor Library",
  type: "Public catalog",
  year: "2026",
  summary: "Find books by subject and check availability.",
  stack: ["Astro", "TypeScript", "CSS"],
  image: `${assetBase}images/project-harbor.webp`,
  detail: "The catalog keeps filters in the URL so readers can share a search and return to the same results.",
},
```

3. Add optional `repo` and `demo` properties with real absolute HTTPS URLs to show GitHub and live-demo actions. Omit unavailable links. [ProjectLinks.astro](../src/components/ProjectLinks.astro) renders them in both views.
4. Reorder objects to change display order. The first entry starts featured; `number` identifies the project. Check `/projects/#project-06` for the gallery anchor and detail dialog.

Delete an entire object to remove a project. Keep at least one: the queue reads `projects[0].title`. The sample rotation tests expect at least three. Remove unused image files only after checking they are not shared.

### Change project presentation

- **Home:** change “Concept projects” and “Selected work” in [index.astro](../src/pages/index.astro). Edit “Design concepts,” preview markup and controls in [ProjectQueue.astro](../src/components/ProjectQueue.astro).
- **Rotation:** `scheduleRotation()` in [portfolio.js](../src/scripts/portfolio.js) uses 4000 milliseconds. `MAX_QUEUED` caps visible previews at three. If changing it, adjust slot percentages in the script, initial card positions in the component and card sizes in CSS. Keep pause and manual controls available.
- **Gallery:** edit introduction, dialog labels, technology labels and back link in [projects.astro](../src/pages/projects.astro). If these are real case studies, update “concept” labels in all views. Keep card, dialog and title IDs paired. Update image alt text if previews are not interfaces.

## About

Find `id="about"` in [index.astro](../src/pages/index.astro). Change its eyebrow, heading, second paragraph and “Discuss a project” link. The first paragraph comes from `portfolio.bio`; `<br />` sets the heading break.

In [portfolio.ts](../src/data/portfolio.ts), `skills` is a list of strings and `services` is a list of `{ title, detail }` objects. Example:

```ts
export const skills = ["Interface design", "Prototyping", "Accessibility"];
export const services = [
  { title: "Design reviews", detail: "I review flows with keyboard and touch users in mind." },
  { title: "Prototyping", detail: "I build working prototypes for usability sessions." },
];
```

The page numbers skills automatically. The same data feeds [profile.txt.ts](../src/pages/profile.txt.ts), which generates `/profile.txt`. Edit that route to change its order, headings or included fields.

**Use a PDF instead:** put `resume.pdf` in `public/`, update `.cv-link` to `href={assetBase + 'resume.pdf'}`, keep `download` and change its label. Changing only the link does not remove `/profile.txt`; delete that route if you no longer want it published.

## Contact

Find `id="contact"` in [index.astro](../src/pages/index.astro). Edit the heading, invitation, labels and form wording. Email and location come from `portfolio`. Replace [contact-story.svg](../public/images/contact-story.svg) for different art. Adjust `.contact-story` position, width and opacity in [global.css](../src/styles/global.css); it is positioned over existing space and should not add form height.

### Social buttons

1. Replace each `https://example.org/` in `portfolio.socials` with a verified profile URL. Keep labels `Facebook`, `X`, `Instagram` and `LinkedIn` for the current icons. Reorder or remove entries as desired.
2. When all URLs are real, remove “Placeholder destination until profile URLs are added.” from `index.astro`. If removing all social links, remove the `.contact-socials` block too.
3. For another service, add an icon path to [Icon.astro](../src/components/Icon.astro) and extend the social icon mapping in `index.astro`. Unknown labels currently fall back to LinkedIn. Keep `target="_blank"` and `rel="noopener noreferrer"`. Hover colors use `--accent` and `--accent-soft`.
4. Update expected labels and destinations in [portfolio.test.mjs](../tests/portfolio.test.mjs); its sample assertions expect four placeholder links.

### Message delivery

**Email draft (default):** leave `PUBLIC_CONTACT_ENDPOINT` unset. “Prepare email” opens a prefilled message in the visitor’s mail app; the visitor must send it. Check recipient, subject and body. Keep the direct email link for visitors without a configured mail app or JavaScript.

**Direct submission:** set `PUBLIC_CONTACT_ENDPOINT` to your public HTTPS form-provider URL. For local development, replace the example before running:

```bash
PUBLIC_CONTACT_ENDPOINT=https://forms.example.org/contact npm run dev
```

The provider must accept cross-origin multipart POST from the deployed origin, fields `name`, `email`, `subject`, `message`, and `Accept: application/json`; it must return 2xx without redirect on success. The browser times out after 15 seconds. Configure the recipient with the provider and test receipt directly. Never put secrets or API keys in a public `PUBLIC_` variable. Restart dev or rebuild after changing environment variables.

**Change fields:** current limits: name 2–80 characters, email, subject 3–120, message 10–1500. Match each label `for` with field `id`, `aria-describedby` with an error element ID, and `data-error` with the field `name`. For added or renamed fields, update `fieldNames`, validation, draft body and messages in [portfolio.js](../src/scripts/portfolio.js), plus provider and form tests.

## Footer

Edit `.site-footer` in [BaseLayout.astro](../src/layouts/BaseLayout.astro). Logo, professional title and name are shared with header or profile. Footer links are separate from header links; update both lists when navigation changes. Keep `data-year` for automatic copyright year. Adjust `.site-footer` and `.footer-right` CSS for spacing and wrapping.

## Design and assets

### Themes and layout

In [global.css](../src/styles/global.css), `:root` sets light tokens and `html[data-theme="dark"]` overrides them. Change both and test the theme toggle. First visit follows system preference unless a choice is stored under `portfolio-theme`.

| Tokens/selectors | Controls |
| --- | --- |
| `--bg`, `--surface`, `--surface-alt`, `--panel-a`, `--panel-b` | Page and panel surfaces |
| `--ink`, `--muted`, `--subtle`, `--line` | Text and borders |
| `--accent`, `--accent-contrast`, `--accent-soft`, `--focus-ring` | Buttons, text, hover and keyboard focus |
| `.section-wrap`, `.site-header` | Shared page width and margins |
| `.about-intro`, `.about-grid`, `.contact-section` | Column sizes, spacing and alignment |

Search for every occurrence of a selector: later rules override earlier ones. Test 900px, 680px and 380px breakpoints, plus gallery 600px rules. Keep queue `matchMedia` checks in [portfolio.js](../src/scripts/portfolio.js) coordinated with CSS. If changing backgrounds, review `theme-color` in the layout and `syncThemeControl()` in the script.

### Keep assets local

- **Images:** `public/images/photo.webp` is published as `images/photo.webp` under the configured base. In Astro use `src={assetBase + 'images/photo.webp'}`, not `public/images/...` or a hardcoded root path. Import `assetBase` from the data module when needed. [design-source/](../design-source/) contains source material and is not published; only put public assets in `public/`.
- **Favicons:** replace [favicon.svg](../public/favicon.svg) and [favicon-dark.svg](../public/favicon-dark.svg). Their names are referenced by layout, theme script and tests.
- **Icons:** add trusted Tabler outline SVG child paths to `paths` in [Icon.astro](../src/components/Icon.astro), not another outer `<svg>`. Use `<Icon name="github" size={16} />`. The wrapper supplies a 24 × 24 viewBox and `currentColor`. Give icon-only buttons accessible names. Preserve applicable license notices.
- **Fonts:** Manrope is bundled locally from Fontsource. To replace it, update `@font-face`, family, supported weights and root font stack. Update the font test and retain the font license. Confirm the font covers your language; current file is a Latin subset.

## Metadata and language

Edit `title` and `description` props in [index.astro](../src/pages/index.astro) and [projects.astro](../src/pages/projects.astro). [BaseLayout.astro](../src/layouts/BaseLayout.astro) creates document title, Open Graph and Twitter metadata. Home also creates Person structured data from profile and skills.

For localization, change `lang="en"` and `og:locale="en_PH"` in the layout (for example, `fr` and `fr_FR`). Translate shared content, headings, navigation, alt text, hidden labels, dialog controls, profile headings and JavaScript messages. Keep IDs and `data-*` hooks stable. Test longer text at mobile widths and update tests that assert visible wording.

## Adding a section

Example: insert between About and Contact in [index.astro](../src/pages/index.astro):

```astro
<section class="writing-section section-wrap" id="writing" aria-labelledby="writing-title">
  <p class="eyebrow">03 / Writing</p>
  <h2 id="writing-title">Recent articles.</h2>
  <p>Notes on designing accessible interfaces.</p>
</section>
```

Add `<a href={assetBase + '#writing'}>Writing</a>` to both header menus and footer. Update mobile numbering and Contact eyebrow. Give `.writing-section` spacing and border consistent with `.about-section`. To remove a section, remove its markup and every link to its ID, including hero cues and calls to action.

## Publishing

Run commands from the project folder. Browser tests use the **last build**, not the dev server.

```bash
npm run build
npx playwright install --only-shell chromium
npm test
npm run preview
```

Install Chromium only once or after a browser version change. `npm run check` runs diagnostics alone. Use the preview URL instead of opening `dist/index.html` directly.

- **GitHub Pages:** use the folder containing `package.json` as repository root. Enable **Settings → Pages → GitHub Actions**. Set optional variables at **Settings → Secrets and variables → Actions → Variables**. Push to `main` or run [deploy.yml](../.github/workflows/deploy.yml) manually. Workflow derives the Pages path, builds, tests and publishes `dist/`.
- **Custom domain or another static host:** set `PUBLIC_SITE_URL` at build time to the complete HTTPS URL including any subdirectory. [astro.config.mjs](../astro.config.mjs) reads this variable. Upload contents of `dist/` at that path. Without a known site URL outside GitHub Actions, base defaults to `/` and canonical links and sitemap are omitted.

Bash example for `/portfolio/`:

```bash
PUBLIC_SITE_URL=https://portfolio.example.org/portfolio/ npm run build
EXPECTED_BASE=/portfolio/ npm test
```

### Launch checklist

- [ ] Check name, initials, logo, favicons, metadata, social destinations and profile download.
- [ ] Remove duplicate projects and placeholder notices. Open each gallery link and dismiss its dialog with Escape.
- [ ] Test both themes, keyboard, touch, reduced motion and screen widths down to 320px.
- [ ] Confirm email draft or provider delivery. Browser tests simulate submission, not inbox delivery.
- [ ] Check deployed home and `/projects/` for missing assets and broken links under the real site base.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Stale content in preview or tests | Save source, rebuild and restart preview. Restart dev after changing environment variables. |
| Images fail after deployment | Check filename case, `assetBase`, configured deployment path and that the whole build was published. |
| Gallery link opens wrong item | Check duplicate `number` values and `#project-…` fragment. |
| Rotation or typing appears stopped | Check reduced motion, active hero side, queue visibility, hover, keyboard focus and manual pause. |
| Test fails after customization | Review [portfolio.test.mjs](../tests/portfolio.test.mjs) for sample labels, URLs, asset names, workflow route count and timing. Update relevant assertions without removing accessibility or interaction coverage. |
