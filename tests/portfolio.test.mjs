import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';

const home = readFileSync('dist/index.html', 'utf8');
const base = home.match(/href="([^"]*\/)favicon\.svg"/)[1];
const origin = 'https://portfolio.test';
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain' };
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function open(t, path = '', width = 1280) {
  const page = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce', hasTouch: width < 680 });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (['warning', 'error'].includes(message.type())) errors.push(message.text());
  });
  // Serve only the generated files at the build's mount point. Never contact a live form provider.
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !url.pathname.startsWith(base)) {
      errors.push(url.href);
      return route.abort();
    }
    const file = resolve('dist', url.pathname.slice(base.length) + (url.pathname.endsWith('/') ? 'index.html' : ''));
    assert.ok(file.startsWith(resolve('dist') + '/'));
    try {
      const body = readFileSync(file);
      await route.fulfill({ body, contentType: types[extname(file)] });
    } catch {
      errors.push(file);
      await route.fulfill({ status: 404 });
    }
  });
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  await page.goto(origin + base + path);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

for (const path of ['', 'projects/']) {
  test(`Built assets, navigation, accessibility and layout: ${path || '/'}`, async t => {
    const page = await open(t, path);
    if (process.env.EXPECTED_BASE) assert.equal(base, process.env.EXPECTED_BASE);
    assert.equal(await page.locator('h1').count(), 1);
    assert.ok(await page.evaluate(() => document.fonts.check('16px Manrope')));
    const canonical = await page.evaluate(() => document.querySelector('link[rel="canonical"]')?.href);
    if (canonical) {
      assert.equal(new URL(canonical).pathname, base + path);
      const sitemap = await page.locator('link[rel="sitemap"]').getAttribute('href');
      assert.ok(sitemap.startsWith(base));
      const index = readFileSync('dist/' + sitemap.slice(base.length), 'utf8');
      assert.ok(index.includes(new URL(base + 'sitemap-0.xml', canonical).href));
      assert.ok(readFileSync('dist/sitemap-0.xml', 'utf8').includes('<loc>' + canonical + '</loc>'));
    }
    if (process.env.EXPECTED_SITE) assert.equal(canonical, process.env.EXPECTED_SITE + path);
    const anchors = await page.locator('a[href]').evaluateAll(links => links.map(a => a.href));
    for (const href of anchors) {
      const url = new URL(href);
      if (url.protocol === 'mailto:') continue;
      if (url.origin !== origin) {
        assert.equal(url.protocol, 'https:');
        assert.ok(!url.hostname.endsWith('example.com') && !href.includes('your-username'));
        continue;
      }
      assert.ok(url.pathname.startsWith(base), href);
      const target = url.pathname.slice(base.length) + (url.pathname.endsWith('/') ? 'index.html' : '');
      const content = readFileSync('dist/' + target, 'utf8');
      if (url.hash) assert.ok(content.includes(`id="${url.hash.slice(1)}"`), href);
    }
    await page.evaluate(() => Promise.all([...document.images].map(img => { img.loading = 'eager'; return img.decode(); })));
    await page.addScriptTag({ content: axe.source });
    const issues = [];
    for (const width of [1280, 901, 768, 681, 390, 320]) {
      await page.setViewportSize({ width, height: 820 });
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const overflow = await page.evaluate(() => {
        const items = [...document.querySelectorAll('html, .project-card.is-active, .project-card.is-active .project-card-info, .hero-side-trigger, .skills-list, .site-header, .contact-grid, .project-page-card')];
        return items.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 && el !== document.documentElement).map(el => [el.className,el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight]);
      });
      if (overflow.length) issues.push({width, overflow});
      if (width === 1280 || width === 320) {
        if (width === 320) {
          await page.locator('.theme-toggle').click();
          await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
        }
        issues.push(...await page.evaluate(async () => (await window.axe.run()).violations.map(v => [innerWidth,v.id,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])])));
      }
    }
    assert.deepEqual(issues, []);
  });
}

test('Hero, queue selection, linked project dialog and return navigation', async t => {
  const page = await open(t);
  await page.locator('[data-hero-side="development"]').focus();
  assert.equal(await page.locator('[data-hero-duo]').getAttribute('data-active-side'), 'development');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('[data-hero-duo]').getAttribute('data-active-side'), 'none');
  assert.ok(await page.locator('[data-pause]').isHidden());
  const cards = page.locator('[data-project-card]');
  await page.locator('[data-prev]').click();
  assert.equal(await cards.last().getAttribute('aria-current'), 'true');
  assert.equal(Number(await page.locator('[data-current]').textContent()), await cards.count());
  await page.locator('[data-next]').click();
  await page.locator('[data-select]:visible').first().click();
  const title = await page.locator('.is-active h3').textContent();
  await page.locator('.is-active .project-action--primary').click();
  assert.equal(await page.locator('dialog[open] h3').textContent(), title);
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({ state: 'detached' });
  await page.locator('button[aria-haspopup="dialog"]:focus').waitFor();
  await page.locator('.project-page-card').first().click({ position: { x: 50, y: 50 } });
  await page.locator('dialog[open] .popover-close').click();
  await page.locator('button[aria-haspopup="dialog"]:focus').waitFor();
  await page.keyboard.press('Enter');
  await page.locator('dialog[open]').waitFor();
  await page.mouse.click(3,3);
  await page.locator('dialog[open]').waitFor({state:'detached'});
  await page.locator('.desktop-nav a').filter({hasText:'About'}).click();
  assert.equal(page.url(), origin + base + '#about');
});

test('Hero types one persistent block and routes workflow packets along connectors', async t => {
  const page = await open(t);
  const code = page.locator('[data-typewriter]');
  const fullCode = await code.textContent();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('[data-hero-side="development"]').focus();
  await page.waitForFunction(() => document.querySelector('[data-typewriter]').textContent.length > 24);
  await page.keyboard.press('Escape');
  const paused = await code.textContent();
  assert.ok(paused.length < fullCode.length && fullCode.startsWith(paused));
  await page.locator('[data-hero-side="automation"]').focus();
  const packetsFollowRoutes = await page.locator('.workflow-packet').evaluateAll(async packets => {
    const paths = [...packets[0].ownerSVGElement.querySelectorAll('.workflow-line')];
    return Promise.all(packets.map(async (packet, index) => {
      const [animation] = packet.getAnimations();
      animation.pause();
      await animation.ready;
      const delay = animation.effect.getTiming().delay;
      return [250, 750].every(time => {
        animation.currentTime = delay + time;
        const path = paths[index];
        const expected = path.getPointAtLength(path.getTotalLength() * time / 1000).matrixTransform(path.getScreenCTM());
        const rect = packet.getBoundingClientRect();
        return Math.hypot(rect.x + rect.width / 2 - expected.x, rect.y + rect.height / 2 - expected.y) < 1;
      });
    }));
  });
  assert.deepEqual(packetsFollowRoutes, [true, true, true]);
  assert.equal(await code.textContent(), paused);
  await page.locator('[data-hero-side="development"]').focus();
  assert.ok((await code.textContent()).startsWith(paused));
  await page.waitForFunction(expected => document.querySelector('[data-typewriter]').textContent === expected, fullCode, { timeout: 6000 });
  assert.equal(await code.getAttribute('data-typing'), '');
  await page.waitForFunction(expected => document.querySelector('[data-typewriter]').textContent.length < expected.length, fullCode, { timeout: 6000 });
  await page.locator('[data-hero-side="automation"]').focus();
  assert.ok(await page.locator('.workflow-line').first().evaluate(el => el.getAnimations().length > 0));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.ghost-workflow').evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  await page.locator('[data-hero-side="development"]').focus();
  assert.equal(await code.textContent(), fullCode);
});

test('Contact artwork uses the SVG overlay without adding form height', async t => {
  const page = await open(t, '#contact', 320);
  const story = page.locator('.contact-story');
  await story.scrollIntoViewIfNeeded();
  await story.evaluate(img => img.decode());
  const image = await story.boundingBox();
  const message = await page.locator('.contact-message').boundingBox();
  const form = await page.locator('.contact-form').boundingBox();
  assert.match(await story.getAttribute('src'), /contact-story\.svg$/);
  assert.equal(await story.evaluate(img => getComputedStyle(img).position), 'absolute');
  assert.ok(image.width > 0 && image.height > 0 && message.height <= form.height + 1);
  const socials = page.locator('.contact-socials a');
  assert.deepEqual((await socials.allTextContents()).map(label => label.trim()), ['Facebook', 'X', 'Instagram', 'LinkedIn']);
  for (const link of await page.locator('.contact-socials a').all()) {
    assert.equal(await link.getAttribute('href'), 'https://example.org/');
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
  }
  const socialLink = page.locator('.contact-socials a').first();
  await socialLink.hover();
  const socialHover = await socialLink.evaluate(link => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--accent)';
    probe.style.backgroundColor = 'var(--accent-soft)';
    document.body.append(probe);
    const expected = getComputedStyle(probe);
    const values = {
      color: getComputedStyle(link).color,
      background: getComputedStyle(link).backgroundColor,
      accent: expected.color,
      accentSoft: expected.backgroundColor,
    };
    probe.remove();
    return values;
  });
  assert.equal(socialHover.color, socialHover.accent);
  assert.equal(socialHover.background, socialHover.accentSoft);
});

test('Touch pin, theme persistence, mobile menu and contact validation', async t => {
  const page = await open(t, '', 390);
  const robot = page.locator('[data-hero-side="automation"]');
  await robot.tap();
  assert.equal(await robot.getAttribute('aria-pressed'), 'true');
  const layerOrder = await page.evaluate(() => ({
    workflow: Number(getComputedStyle(document.querySelector('.ghost-workflow')).zIndex),
    artwork: Number(getComputedStyle(document.querySelector('.hero-art-layer')).zIndex),
    human: Number(getComputedStyle(document.querySelector('.hero-character--human')).zIndex),
    robot: Number(getComputedStyle(document.querySelector('.hero-character--robot')).zIndex),
    trigger: Number(getComputedStyle(document.querySelector('.hero-side-trigger--right')).zIndex),
  }));
  assert.ok(layerOrder.workflow < layerOrder.artwork);
  assert.ok(layerOrder.human > layerOrder.robot);
  assert.ok(layerOrder.trigger < layerOrder.artwork);
  await robot.tap();
  assert.equal(await robot.getAttribute('aria-pressed'), 'false');
  await page.locator('.theme-toggle').tap();
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.locator('.menu-toggle').tap();
  await page.locator('.mobile-nav a').last().tap();
  assert.ok(await page.locator('.mobile-nav').isHidden());
  await page.locator('.form-submit').tap();
  assert.equal(await page.locator('[aria-invalid="true"]').count(),4);
  await page.locator('#name').fill('Portfolio Test');
  await page.locator('#email').fill('test@example.org');
  await page.locator('#subject').fill('Project question');
  await page.locator('#message').fill('A message for testing only.');
  if (await page.locator('form').getAttribute('action')) {
    const endpoint = await page.locator('form').getAttribute('action');
    await page.route(endpoint, route => route.fulfill({status: 200, headers: {'access-control-allow-origin': '*'}, json: {ok:true}}));
    await page.locator('.form-submit').click();
    await page.getByText('Message submitted.',{exact:false}).waitFor();
  } else {
    await page.evaluate(() => {
      document.addEventListener('click', event => {
        if (event.target.closest('a[href^="mailto:"]')) event.preventDefault();
      });
    });
    await page.locator('.form-submit').click();
    const draft = new URL(await page.locator('[data-draft]').getAttribute('href'));
    assert.equal(draft.protocol, 'mailto:');
    assert.equal(draft.searchParams.get('subject'), 'Project question');
    assert.match(draft.searchParams.get('body'), /A message for testing only/);
  }
});

test('Automatic rotation respects hover, keyboard focus, manual pause and motion settings', async t => {
  const page = await open(t);
  const current = page.locator('[data-current]');
  await page.locator('[data-project-queue]').scrollIntoViewIfNeeded();
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('[data-pause]').waitFor();
  await page.clock.fastForward(4100);
  assert.equal(await current.textContent(), '02');
  await page.locator('[data-next]').hover();
  await page.clock.fastForward(4100);
  assert.equal(await current.textContent(), '02');
  await page.locator('[data-pause]').click();
  await page.mouse.move(1, 1);
  await page.locator('[data-pause]').blur();
  await page.clock.fastForward(4100);
  assert.equal(await current.textContent(), '02');
  await page.locator('[data-pause]').click();
  await page.mouse.move(1, 1);
  await page.clock.fastForward(4100);
  assert.equal(await current.textContent(), '02');
  await page.locator('[data-pause]').blur();
  await page.clock.fastForward(4100);
  assert.equal(await current.textContent(), '03');
});
