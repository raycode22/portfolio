const root = document.documentElement;
/** @type {HTMLButtonElement | null} */
const themeButton = document.querySelector('.theme-toggle');
/** @type {HTMLMetaElement | null} */
const themeMeta = document.querySelector('meta[name="theme-color"]');
/** @type {HTMLLinkElement | null} */
const favicon = document.querySelector('link[rel="icon"]');

function syncThemeControl() {
  const dark = root.dataset.theme === 'dark';
  themeButton?.setAttribute('aria-pressed', String(dark));
  themeButton?.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  if (themeMeta) themeMeta.content = dark ? '#222222' : '#ffffff';
  if (favicon) {
    const iconUrl = new URL(favicon.href);
    iconUrl.pathname = iconUrl.pathname.replace(
      /favicon(?:-dark)?\.svg$/u,
      dark ? 'favicon-dark.svg' : 'favicon.svg'
    );
    favicon.href = iconUrl.href;
  }
}

syncThemeControl();
themeButton?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('portfolio-theme', root.dataset.theme);
  } catch {
    // The selected theme remains active for this page view.
  }
  syncThemeControl();
});

/** @type {HTMLButtonElement | null} */
const menuButton = document.querySelector('.menu-toggle');
/** @type {HTMLElement | null} */
const mobileNav = document.querySelector('.mobile-nav');

function closeMobileNav() {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mobileNav.hidden = true;
}

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (mobileNav) mobileNav.hidden = !open;
});

mobileNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMobileNav);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileNav && !mobileNav.hidden) {
    closeMobileNav();
    menuButton?.focus();
  }
});

/** @type {HTMLElement | null} */
const heroDuo = document.querySelector('[data-hero-duo]');
const heroTriggers = Array.from(
  document.querySelectorAll('button[data-hero-side]'),
  (trigger) => /** @type {HTMLButtonElement} */ (trigger)
);
/** @type {HTMLElement | null} */
const ghostCode = heroDuo?.querySelector('[data-typewriter]') ?? null;
const developmentCode = ghostCode?.textContent ?? '';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let pinnedHeroSide = null;
let typewriterTimer = 0;
let typedCharacters = 0;
let typingForward = true;
let typewriterPauseUntil = 0;

function syncTypewriter() {
  window.clearTimeout(typewriterTimer);
  typewriterTimer = 0;
  if (!ghostCode) return;
  ghostCode.removeAttribute('data-typing');
  if (heroDuo?.dataset.activeSide !== 'development' || document.hidden) return;

  if (reducedMotion.matches) {
    ghostCode.textContent = developmentCode;
    return;
  }

  ghostCode.textContent = developmentCode.slice(0, typedCharacters);
  ghostCode.setAttribute('data-typing', '');
  typewriterTimer = window.setTimeout(typeNextCharacter, 45);
}

function typeNextCharacter() {
  if (!ghostCode) return;
  if (Date.now() < typewriterPauseUntil) {
    typewriterTimer = window.setTimeout(typeNextCharacter, typewriterPauseUntil - Date.now());
    return;
  }

  typedCharacters += typingForward ? 1 : -1;
  ghostCode.textContent = developmentCode.slice(0, typedCharacters);
  if (typedCharacters >= developmentCode.length) {
    typingForward = false;
    typewriterPauseUntil = Date.now() + 1100;
  } else if (typedCharacters <= 0) {
    typedCharacters = 0;
    typingForward = true;
    typewriterPauseUntil = Date.now() + 320;
  }

  const character = developmentCode[Math.max(0, typedCharacters - 1)];
  typewriterTimer = window.setTimeout(typeNextCharacter, character === '\n' ? 95 : typingForward ? 27 : 16);
}

function setHeroSide(side) {
  if (!heroDuo) return;
  const nextSide = side || 'none';
  const previousSide = heroDuo.dataset.activeSide;
  heroDuo.dataset.activeSide = nextSide;
  heroTriggers.forEach((trigger) => {
    trigger.setAttribute('aria-pressed', String(trigger.dataset.heroSide === nextSide));
  });

  if (nextSide !== previousSide) syncTypewriter();
}

function syncHeroSide() {
  const focused = heroTriggers.find((trigger) => trigger === document.activeElement);
  const hoverSupported = window.matchMedia('(hover: hover)').matches;
  const hovered = hoverSupported
    ? heroTriggers.find((trigger) => trigger.matches(':hover'))
    : null;
  setHeroSide(pinnedHeroSide || focused?.dataset.heroSide || hovered?.dataset.heroSide || null);
}

heroTriggers.forEach((trigger) => {
  const side = trigger.dataset.heroSide;
  trigger.addEventListener('pointerenter', () => setHeroSide(pinnedHeroSide || side));
  trigger.addEventListener('pointerleave', syncHeroSide);
  trigger.addEventListener('focus', () => setHeroSide(side));
  trigger.addEventListener('blur', () => window.requestAnimationFrame(syncHeroSide));
  trigger.addEventListener('click', () => {
    if (!window.matchMedia('(hover: none)').matches) return;
    pinnedHeroSide = pinnedHeroSide === side ? null : side;
    setHeroSide(pinnedHeroSide);
  });
});

heroDuo?.addEventListener('keydown', /** @param {KeyboardEvent} event */ (event) => {
  if (event.key === 'Escape') {
    pinnedHeroSide = null;
    setHeroSide(null);
  }
});

document.addEventListener('visibilitychange', syncTypewriter);
reducedMotion.addEventListener('change', syncTypewriter);

// Project queue: one featured card, selectable previews, four-second rotation.
/** @type {HTMLElement | null} */
const queue = document.querySelector('[data-project-queue]');
if (queue) {
  const cards = Array.from(
    queue.querySelectorAll('article[data-project-card]'),
    (card) => /** @type {HTMLElement} */ (card)
  );
  /** @type {HTMLElement | null} */
  const current = queue.querySelector('[data-current]');
  /** @type {HTMLElement | null} */
  const status = queue.querySelector('[data-queue-status]');
  /** @type {HTMLButtonElement | null} */
  const pauseButton = queue.querySelector('button[data-pause]');
  const pauseLabel = pauseButton?.querySelector('[data-pause-label]');
  const compactLayout = window.matchMedia('(max-width: 680px)');
  const tabletLayout = window.matchMedia('(max-width: 900px)');
  let index = 0;
  let timer = null;
  let resizeFrame = 0;
  let manuallyPaused = false;
  let pointerInside = false;
  let focusInside = false;
  let queueVisible = !('IntersectionObserver' in window);

  function stopRotation() {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
  }

  function canRotate() {
    return !manuallyPaused
      && !pointerInside
      && !focusInside
      && !document.hidden
      && !reducedMotion.matches
      && queueVisible
      && cards.length > 1;
  }

  function scheduleRotation() {
    stopRotation();
    if (!canRotate()) return;
    timer = window.setTimeout(() => showProject(index + 1, false), 4000);
  }

  // Keep the queue layout stable for any number of projects by showing at most
  // one featured card plus three queued previews; extra projects stay reachable
  // through the "see more projects" link.
  const MAX_QUEUED = 3;

  function renderProjects() {
    cards.forEach((card, cardIndex) => {
      const slot = (cardIndex - index + cards.length) % cards.length;
      const active = slot === 0;
      const queuedSlot = slot - 1; // 0-based among queued cards
      const visible = active || queuedSlot < MAX_QUEUED;
      const compact = compactLayout.matches;
      const tablet = tabletLayout.matches;
      const top = compact || active ? '0%' : `${queuedSlot * 33.333}%`;
      const left = active
        ? '0%'
        : compact
          ? `${queuedSlot * 34}%`
          : `calc(100% - ${tablet ? 220 : 278}px)`;

      card.style.setProperty('--queue-top', top);
      card.style.setProperty('--queue-left', left);
      card.style.display = visible ? '' : 'none';
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-current', String(active));
      card.setAttribute('aria-hidden', String(!visible));

      /** @type {HTMLElement | null} */
      const details = card.querySelector('[data-card-info]');
      /** @type {HTMLButtonElement | null} */
      const select = card.querySelector('button[data-select]');
      if (details) details.inert = !active;
      if (select) select.hidden = active || !visible;
    });

    if (current) current.textContent = String(index + 1).padStart(2, '0');
    if (status) {
      const title = cards[index]?.querySelector('.project-card-info h3')?.textContent?.trim() || 'Project';
      status.textContent = `Project ${index + 1} of ${cards.length}: ${title}`;
    }
  }

  function showProject(nextIndex, announce = true) {
    index = (nextIndex + cards.length) % cards.length;
    if (status) status.setAttribute('aria-live', announce ? 'polite' : 'off');
    renderProjects();
    scheduleRotation();
  }

  queue.querySelector('[data-next]')?.addEventListener('click', () => showProject(index + 1));
  queue.querySelector('[data-prev]')?.addEventListener('click', () => showProject(index - 1));

  cards.forEach((card, cardIndex) => {
    card.querySelector('button[data-select]')?.addEventListener('click', () => {
      showProject(cardIndex);
      const heading = card.querySelector('.project-card-info h3');
      if (heading instanceof HTMLElement) heading.focus({ preventScroll: true });
    });
  });

  pauseButton?.addEventListener('click', () => {
    manuallyPaused = !manuallyPaused;
    pauseButton.setAttribute('aria-pressed', String(manuallyPaused));
    pauseButton.setAttribute('aria-label', manuallyPaused ? 'Resume project rotation' : 'Pause project rotation');
    if (pauseLabel) pauseLabel.textContent = manuallyPaused ? 'Resume rotation' : 'Pause rotation';
    scheduleRotation();
  });

  queue.addEventListener('pointerenter', () => {
    pointerInside = true;
    stopRotation();
  });
  queue.addEventListener('pointerleave', () => {
    pointerInside = false;
    scheduleRotation();
  });
  queue.addEventListener('focusin', () => {
    focusInside = true;
    stopRotation();
  });
  queue.addEventListener('focusout', /** @param {FocusEvent} event */ (event) => {
    if (!(event.relatedTarget instanceof Node) || !queue.contains(event.relatedTarget)) {
      focusInside = false;
      scheduleRotation();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRotation();
    else scheduleRotation();
  });
  function syncRotationPreference() {
    if (pauseButton) pauseButton.hidden = reducedMotion.matches;
    scheduleRotation();
  }
  reducedMotion.addEventListener('change', syncRotationPreference);
  if ('IntersectionObserver' in window) {
    const queueObserver = new IntersectionObserver((entries) => {
      queueVisible = Boolean(entries[0]?.isIntersecting);
      if (queueVisible) scheduleRotation();
      else stopRotation();
    }, { rootMargin: '160px 0px' });
    queueObserver.observe(queue);
  }
  window.addEventListener('resize', () => {
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      renderProjects();
    });
  }, { passive: true });

  renderProjects();
  syncRotationPreference();
}

const year = document.querySelector('[data-year]');
if (year) year.textContent = String(new Date().getFullYear());

/** @type {HTMLFormElement | null} */
const form = document.querySelector('form[data-contact-form]');
if (form) {
  form.noValidate = true;
  form.hidden = false;
  const feedback = form.querySelector('[data-form-status]');
  const initialFeedback = feedback?.textContent;
  form.addEventListener('input', event => {
    if (feedback) feedback.textContent = initialFeedback;
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      field.removeAttribute('aria-invalid');
      const error = document.getElementById(field.id + '-error');
      if (error) error.textContent = '';
    }
    const draft = form.querySelector('[data-draft]');
    if (draft) {
      draft.hidden = true;
      draft.removeAttribute('href');
    }
  });
}
form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const fieldNames = ['name', 'email', 'subject', 'message'];
  let valid = true;

  fieldNames.forEach((name) => {
    const field = form.elements.namedItem(name);
    const error = form.querySelector(`[data-error="${name}"]`);
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;

    const value = field.value.trim();
    let message = '';
    if (!value) message = 'Please complete this field.';
    else if (name === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
      message = 'Enter a valid email address.';
    } else if (field.minLength > 0 && value.length < field.minLength) {
      message = `Please enter at least ${field.minLength} characters.`;
    }

    if (error) error.textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
    if (message) valid = false;
  });

  if (!valid) {
    const status = form.querySelector('[data-form-status]');
    if (status) status.textContent = 'Check the highlighted fields.';
    const invalidField = form.querySelector('[aria-invalid="true"]');
    if (invalidField instanceof HTMLElement) invalidField.focus();
    return;
  }

  const data = new FormData(form);
  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('button[type="submit"]');
  if (form.hasAttribute('action') && status && submit instanceof HTMLButtonElement) {
    if (submit.disabled) return;
    submit.disabled = true;
    const fields = form.querySelectorAll('input, textarea');
    fields.forEach(field => { field.readOnly = true; });
    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: data, headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000), redirect: 'error',
      });
      if (!response.ok) throw new Error('Delivery failed');
      form.reset();
      status.textContent = 'Message submitted. Thank you for getting in touch.';
    } catch {
      status.textContent = 'Could not confirm delivery. Try again or use the direct email address.';
    } finally {
      fields.forEach(field => { field.readOnly = false; });
      submit.disabled = false;
    }
    return;
  }
  const subject = encodeURIComponent(String(data.get('subject')));
  const body = encodeURIComponent(`From: ${data.get('name')} (${data.get('email')})\n\n${data.get('message')}`);
  if (status) {
    status.textContent = 'Send the draft in your email app. If it didn’t open, use the direct email address.';
  }
  const draft = form.querySelector('[data-draft]');
  if (draft) {
    draft.href = 'mailto:' + form.dataset.contactEmail + '?subject=' + subject + '&body=' + body;
    draft.hidden = false;
    draft.click();
  }
});

document.querySelectorAll('.project-page-card').forEach(card => {
  const dialog = card.querySelector('dialog');
  const trigger = card.querySelector('button[aria-haspopup="dialog"]');
  if (!dialog || !(trigger instanceof HTMLButtonElement)) return;
  trigger.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.popover-close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (location.hash === '#' + card.id) history.replaceState(null, '', location.pathname + location.search);
    trigger.focus({ preventScroll: true });
  });
});

function openLinkedProject() {
  const card = document.getElementById(location.hash.slice(1));
  if (!card?.matches('.project-page-card')) return;
  card.querySelector('button[aria-haspopup]')?.focus({ preventScroll: true });
  card.querySelector('dialog')?.showModal();
}
window.addEventListener('hashchange', openLinkedProject);
openLinkedProject();
