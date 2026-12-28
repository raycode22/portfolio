# Christian Ray C. Enriquez — Portfolio

Static Astro portfolio with a home page, a project gallery and a downloadable plain-text professional profile. No client UI framework or application server is required.

## Template customization

See the [portfolio template guide](docs/template-guide.md) for how to customize the navigation, hero, projects, About, Contact, footer, local assets, metadata and deployment settings.

## Local development

Use Node.js 24 LTS (minimum 22.23.4) and npm 10 or later. From the directory containing `package.json`:

```bash
npm ci
npm run dev
```

## Production checks

```bash
npm run build
npx playwright install --only-shell chromium
npm test
npm run preview
```

`npm run build` runs `astro check` before generating `dist/`. `npm run check` runs diagnostics alone. The browser tests use the existing build, serve its files in memory and intercept form delivery. On Linux machines without Chromium system libraries, install the browser with `--with-deps`. The tests check internal links, image loading, overflow from 320 to 1280 pixels, axe accessibility rules, browser errors and interaction flows. They are not a Lighthouse measurement or a guarantee of real email delivery.

## Content and interaction

- [Portfolio data](src/data/portfolio.ts) supplies identity, skills, services and four design concepts. These are not represented as shipped client work. No verified external project URLs, social profiles, employment dates or original CV were supplied. Optional `repo` and `demo` URLs enable GitHub and live demo actions for each project. The [profile download](src/pages/profile.txt.ts) uses the same data as the page.
- [Home](src/pages/index.astro) includes Person structured data. The shared [layout](src/layouts/BaseLayout.astro) supplies navigation, skip link, page metadata, theme initialization and footer. Manrope is served locally from Fontsource; its OFL notice is included in the public output.
- The [hero](src/components/Hero.astro) uses the original full-canvas SVGs. Hover or focus Development or Automation, tap to pin or unpin, or press Escape to reset. Development continuously types and erases one code block; Automation loops its route dashes, packets, and node pulses. Artwork stays above these overlays, including on mobile. Both show a static version when reduced motion is enabled. The original design sources stay outside the public build.
- UI and social icons use inline SVG path data from the [Tabler Icons](https://tabler.io/icons) outline set (MIT licensed), keeping icon rendering local without a runtime icon dependency.
- The [queue](src/components/ProjectQueue.astro) shows one featured project and up to three previews. It advances every four seconds near the viewport unless hovered, focused, paused, hidden or reduced motion is requested. Manual navigation stays available. View details opens a linkable native dialog in the [gallery](src/pages/projects.astro); Escape, the close button or a backdrop click dismisses it.
- Contact uses the supplied `design-source/STORY.svg` as a lightweight decorative overlay in the form column, so it fills the existing space without increasing the section height. The social links in [portfolio data](src/data/portfolio.ts) currently open the reserved `example.org` placeholder in a new tab until real profile URLs are supplied; their hover state follows the active theme accent.
- The form validates the fields and opens a prefilled draft in the visitor's mail app by default. The visitor must send it. A direct email link is always available. For direct submission, configure `PUBLIC_CONTACT_ENDPOINT` with your own HTTPS form provider URL. It must accept cross-origin multipart POST with `name`, `email`, `subject`, `message`, support `Accept: application/json`, and return a 2xx response without redirect on success. Verify the recipient and provider delivery before relying on it. Never place credentials in public variables.

## GitHub Pages

Publish this directory as the repository root, enable **Settings → Pages → GitHub Actions**, and push to `main` or run [deploy.yml](.github/workflows/deploy.yml) manually. The workflow performs a locked install, builds, tests in Chromium and deploys `dist/` only after passing checks.

In Actions the default URL is `https://<owner>.github.io/<repository>/` for a project or `https://<owner>.github.io/` for the owner's Pages repository. For a custom domain, configure Pages and set the **repository variable** `PUBLIC_SITE_URL` to the complete HTTPS deployment URL including any subdirectory. It overrides both origin and base. Set `PUBLIC_CONTACT_ENDPOINT` as a repository variable only when a verified provider is available. Without a configured site URL outside Actions, the build uses `/` and omits canonical URLs and the sitemap. When the site URL is known, the build generates a sitemap index and links it in the document head. For other static hosting, upload the contents of `dist/` at the configured base.

To reproduce a project Pages deployment locally:

```bash
GITHUB_ACTIONS=true GITHUB_REPOSITORY=owner/portfolio-rebuild npm run build
EXPECTED_BASE=/portfolio-rebuild/ npm test
```
