import { config } from './config.js';
import { initRibbonVideo } from './ribbon-video.js';
import { initHeroFlow, IMG_W, IMG_H, PAINTED_BUBBLES } from './hero-flow.js';
import { initBubbles } from './bubbles.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Nav ---------- */
const nav = $('#nav');
const toggle = $('#nav-toggle');
let lastY = window.scrollY;
const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle('is-scrolled', y > 40);
  // Hide on the way down, bring back on the way up.
  if (Math.abs(y - lastY) > 6) {
    nav.classList.toggle('is-hidden', y > lastY && y > 200);
    lastY = y;
  }
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const setMenu = (open) => {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
$$('.nav__links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
window.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

// Mark the nav link of the section in view.
const links = new Map($$('.nav__links a').map((a) => [a.getAttribute('href').slice(1), a]));
const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    const a = links.get(e.target.id);
    if (!a) return;
    if (e.isIntersecting) {
      links.forEach((l) => l.removeAttribute('aria-current'));
      a.setAttribute('aria-current', 'true');
    }
  }),
  { rootMargin: '-45% 0px -45% 0px' },
);
links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

/* ---------- Booking + social links ---------- */
$$('[data-book]').forEach((a) => {
  if (config.bookingUrl) { a.href = config.bookingUrl; a.target = '_blank'; a.rel = 'noopener'; }
  // No booking link yet: go to the contact section. The button inside that section goes on to the form.
  else a.href = a.closest('#contact') ? '#contact-form' : '#contact';
});
$$('[data-social]').forEach((a) => {
  const url = config.social[a.dataset.social];
  if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  else {
    a.title = 'Link coming soon';
    a.setAttribute('aria-disabled', 'true');
    a.addEventListener('click', (e) => e.preventDefault());
  }
});
$('#year').textContent = new Date().getFullYear();

/* ---------- Work gallery ---------- */
$$('[data-gallery]').forEach((g) => {
  const track = $('.gallery__track', g);
  const [prev, next] = $$('.gallery__nav button', g);
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    g.classList.toggle('is-scrollable', max > 4);
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  };
  const step = (dir) => {
    const card = $('.project', track);
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: 'smooth' });
  };
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  new ResizeObserver(update).observe(track);
  update();
});

/* ---------- Automation flow ---------- */
// DRAFT copy for the stage details (written by Claude, pending Sebastian's approval).
const stages = {
  lead: ['Lead', 'Someone reaches out: a form, a message, a call.'],
  agent: ['AI Agent', 'Reads the inquiry, answers the first questions and decides what happens next.'],
  crm: ['CRM', 'Saves the contact and the full conversation in your CRM.'],
  followup: ['Follow-up', 'Sends the next message when it is due, written for that person.'],
  onboarding: ['Onboarding', 'Welcomes the new customer and walks them through the first steps.'],
};
$$('[data-flow]').forEach((flow) => {
  const detail = $('[data-flow-detail]');
  const buttons = $$('.stage', flow);
  const section = flow.closest('section');
  const inner = $('.automation__inner', section);
  let current = null;
  const select = (btn) => {
    if (btn === current) return;
    current = btn;
    const at = buttons.indexOf(btn);
    buttons.forEach((b, i) => {
      b.classList.toggle('is-active', b === btn);
      b.classList.toggle('is-done', i < at);
      b.setAttribute('aria-pressed', String(b === btn));
    });
    detail.style.setProperty('--at', at);   // the description sits under the lit step
    const [title, text] = stages[btn.dataset.stage];
    detail.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = title;
    detail.append(b, text);
    detail.classList.remove('is-swapping');
    void detail.offsetWidth;
    detail.classList.add('is-swapping');
  };

  // On a wide screen the section holds still and scrolling walks through the five steps.
  // It only does this when the whole section fits on the screen and motion is welcome.
  const wide = window.matchMedia('(min-width: 1001px)');
  const calm = { matches: new URLSearchParams(location.search).get('motion') === 'off' };   // motion is always on unless the address says ?motion=off
  let pinned = false;
  const fit = () => {
    section.classList.toggle('is-pinned', wide.matches && !calm.matches);
    if (section.classList.contains('is-pinned') && inner.scrollHeight > inner.clientHeight + 2) section.classList.remove('is-pinned');
    pinned = section.classList.contains('is-pinned') && getComputedStyle(inner).position === 'sticky';
    if (!pinned) section.classList.remove('is-pinned');
    follow();
  };
  const travel = () => Math.max(1, section.offsetHeight - window.innerHeight);
  let queued = false;
  const follow = () => {
    queued = false;
    const r = section.getBoundingClientRect();
    if (pinned) {
      const p = Math.min(1, Math.max(0, -r.top / travel()));
      select(buttons[Math.min(buttons.length - 1, Math.floor(p * buttons.length))]);
    } else if (!wide.matches && !calm.matches && r.top < window.innerHeight && r.bottom > 0) {
      // On a phone the steps are stacked: the one passing the middle of the screen lights up.
      const mid = window.innerHeight * 0.5;
      let best = buttons[0], gap = Infinity;
      for (const b of buttons) {
        const br = b.getBoundingClientRect();
        const d = Math.abs((br.top + br.bottom) / 2 - mid);
        if (d < gap) { gap = d; best = b; }
      }
      select(best);
    }
  };
  window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
  window.addEventListener('resize', fit);

  buttons.forEach((b, i) => {
    b.addEventListener('click', () => {
      if (!pinned) return select(b);
      // While it holds, a click travels to that step's place in the scroll.
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + travel() * (i + 0.5) / buttons.length, behavior: 'smooth' });
    });
    b.addEventListener('mouseenter', () => { if (!pinned && wide.matches) select(b); });
    b.addEventListener('focus', () => { if (!pinned) select(b); });
  });
  select($('.stage.is-active', flow) || buttons[0]);
  fit();
  document.fonts?.ready.then(fit);
});

/* ---------- Process ---------- */
$$('[data-process]').forEach((p) => {
  const navBtns = $$('.process__nav button', p);
  const cards = $$('.step', p);
  const select = (i) => {
    navBtns.forEach((b) => b.classList.toggle('is-active', +b.dataset.step === i));
    cards.forEach((c) => c.classList.toggle('is-active', +c.dataset.step === i));
  };
  navBtns.forEach((b) => {
    b.addEventListener('click', () => select(+b.dataset.step));
    b.addEventListener('mouseenter', () => select(+b.dataset.step));
    b.addEventListener('focus', () => select(+b.dataset.step));
  });
  cards.forEach((c) => c.addEventListener('mouseenter', () => select(+c.dataset.step)));
});

/* ---------- Contact form ---------- */
const form = $('#contact-form');
const note = $('#form-note');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fields = $$('input, textarea', form);
  let firstBad = null;
  fields.forEach((f) => {
    const bad = !f.checkValidity();
    f.classList.toggle('is-invalid', bad);
    f.setAttribute('aria-invalid', String(bad));
    if (bad && !firstBad) firstBad = f;
  });
  if (firstBad) {
    note.textContent = 'Please fill in your name, a valid email and a short message.';
    firstBad.focus();
    return;
  }
  if (!config.contactEndpoint) {
    // INTEGRATION POINT: set contactEndpoint in src/config.js.
    note.textContent = 'This form isn’t connected yet, so nothing was sent.';
    return;
  }
  note.textContent = 'Sending…';
  try {
    const res = await fetch(config.contactEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!res.ok) throw new Error(String(res.status));
    form.reset();
    note.textContent = 'Got it. We’ll get back to you soon.';
  } catch {
    note.textContent = 'That didn’t go through. Please try again in a moment.';
  }
});

/* ---------- Scroll reveal ---------- */
// Motion is always on, whatever the computer's own animation setting. Only ?motion=off gives the still page (used by the tests).
const reduce = new URLSearchParams(location.search).get('motion') === 'off';
document.documentElement.classList.toggle('calm', reduce);
if (!reduce) {
  // On wide screens the project cards slide in with the scroll instead (see "Work cards" below).
  const slides = window.matchMedia('(min-width: 1001px)').matches;
  const targets = $$(`.work__intro, ${slides ? '' : '.project, '}.services__side, .service, .automation__head, .flow li, .process__head, .step, .about__copy, .contact__head, .form`);
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }),
    { rootMargin: '0px 0px -8% 0px' },
  );
  targets.forEach((t, i) => {
    t.classList.add('reveal');
    const sibs = t.parentElement ? [...t.parentElement.children].indexOf(t) : 0;
    t.style.transitionDelay = `${Math.min(sibs, 5) * 70}ms`;
    io.observe(t);
  });
}

/* ---------- Services headline: the words rise into place one after another ---------- */
// Each word sits in its own little window and comes up from below when the headline scrolls into view.
// The text itself is untouched: same words, same line breaks.
if (!reduce) {
  const title = $('#services-title');
  let n = 0;
  const split = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 1) { split(child); continue; }
      if (child.nodeType !== 3) continue;
      const frag = document.createDocumentFragment();
      for (const part of child.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(' '); continue; }
        const word = document.createElement('span');
        word.className = 'word';
        const inner = document.createElement('span');
        inner.textContent = part;
        inner.style.transitionDelay = `${n++ * 80}ms`;
        word.append(inner);
        frag.append(word);
      }
      child.replaceWith(frag);
    }
  };
  split(title);
  title.classList.add('is-split');
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    title.classList.add('is-in');
    seen.disconnect();
  }, { rootMargin: '0px 0px -12% 0px' });
  seen.observe(title);
}

/* ---------- Work cards: slide in from the right as you scroll into the section ---------- */
// Tied to the scroll, one card after another, settling in the row they sit in on the approved design.
// Wide screens only: on phones the cards are a sideways strip and keep the simple fade.
{
  const track = $('.gallery__track');
  const cards = $$('.project');
  const wide = window.matchMedia('(min-width: 1001px)');
  let queued = false;
  const place = () => {
    queued = false;
    const on = wide.matches && !reduce;
    track.classList.toggle('is-sliding', on);
    if (!on) { cards.forEach((c) => { c.style.translate = ''; c.style.opacity = ''; }); return; }
    const vh = window.innerHeight;
    // 0 when the row's top edge enters at the bottom of the screen, 1 once it has come 60% of the way up.
    const p = Math.min(1, Math.max(0, (vh - track.getBoundingClientRect().top) / (vh * 0.6)));
    track.classList.toggle('is-settled', p >= 1);
    cards.forEach((c, i) => {
      const t = Math.min(1, Math.max(0, (p - i * 0.09) / 0.64));
      const e = 1 - (1 - t) ** 3;
      c.style.translate = `${((1 - e) * (window.innerWidth * (0.3 + i * 0.07))).toFixed(1)}px 0`;
      c.style.opacity = Math.min(1, t * 2.5).toFixed(3);
    });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(place); } };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  place();
}

/* ---------- About: the painting opens out from the tower as you scroll into the section ---------- */
// A circle grows from the tower's light until the whole painting shows. Tied to the scroll.
{
  const about = $('#about');
  const art = $('.about__art');
  const phone = window.matchMedia('(max-width: 1000px)');
  let queued = false;
  const open = () => {
    queued = false;
    if (reduce) return;
    const vh = window.innerHeight;
    // 0 when the section's top edge is 70% of the way down the screen, 1 just before it reaches the top.
    const p = Math.min(1, Math.max(0, (vh * 0.7 - about.getBoundingClientRect().top) / (vh * 0.65)));
    if (p >= 1) { art.style.clipPath = ''; return; }
    const e = p * p;   // starts small at the tower, then opens fast
    art.style.clipPath = `circle(${(e * 125).toFixed(2)}vmax at ${phone.matches ? '62% 46%' : '78% 44%'})`;
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(open); } };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  open();
}

/* ---------- Contact: the last section stops and holds for a moment ---------- */
// Wide screens only, and only when everything in it fits on one screen.
{
  const section = $('#contact');
  const inner = $('.contact__inner');
  const wide = window.matchMedia('(min-width: 1001px)');
  const fit = () => {
    section.classList.toggle('is-pinned', wide.matches && !reduce);
    if (!section.classList.contains('is-pinned')) return;
    section.style.setProperty('--foot', `${$('.footer').offsetHeight}px`);
    const ok = getComputedStyle(inner).position === 'sticky' && inner.scrollHeight <= inner.clientHeight + 2;
    if (!ok) section.classList.remove('is-pinned');
  };
  window.addEventListener('resize', fit);
  document.fonts?.ready.then(fit);
  fit();
}

/* ---------- Scroll lift ---------- */
// Scrolling down makes everything in the hero rise faster for a moment, then it settles.
const lift = { value: 0, lastY: window.scrollY, lastT: performance.now() };
const liftNow = () => {
  const now = performance.now();
  lift.value *= Math.exp(-(now - lift.lastT) / 1000 * 1.6);
  lift.lastT = now;
  return lift.value;
};
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  liftNow();
  // A light touch only: a big surge reads as a stutter.
  if (y > lift.lastY) lift.value = Math.min(0.8, lift.value + (y - lift.lastY) * 0.004);
  lift.lastY = y;
}, { passive: true });

/* ---------- Live ribbon ---------- */
// The filmed ribbon runs behind every section below the hero. The hero keeps its painted ribbon.
// How much of it shows depends on the section: full where there is little to read,
// pulled back to the edge where people read or click, gone over the About painting.
const RIBBON_LOOK = {
  top:        { alpha: 1,    x: 0.9,  size: 1.3 },   // where the painted hero ribbon leaves the picture
  work:       { alpha: 0.6,  x: 0.9,  size: 1.15 },
  services:   { alpha: 0.5,  x: 0.94, size: 1.1 },
  automation: { alpha: 0.5,  x: 0.94, size: 1.1 },
  process:    { alpha: 0.5,  x: 0.94, size: 1.1 },
  about:      { alpha: 0,    x: 0.94, size: 1.1 },
  contact:    { alpha: 1,    x: 0.8,  size: 1.4 },
};
const ribbonCanvas = $('#ribbon');
// For finding what slows a machine down: add ?off=ribbon or ?off=hero (or ?off=ribbon,hero) to the address.
const switchedOff = new URLSearchParams(location.search).get('off') || '';
const ribbon = switchedOff.includes('ribbon') ? null : initRibbonVideo(ribbonCanvas);
if (ribbon) {
  window.__ribbon = ribbon;
  document.documentElement.classList.add('live-ribbon');
  const hero = $('#top');
  const narrow = window.matchMedia('(max-width: 1000px)');
  const zones = Object.keys(RIBBON_LOOK).map((id) => ({ el: document.getElementById(id), look: RIBBON_LOOK[id] })).filter((z) => z.el);
  // Measured once (and on resize), not on every scroll tick.
  let heroBottom = 0, heroH = 0;
  const measure = () => {
    heroH = hero.offsetHeight;
    heroBottom = hero.offsetTop + heroH;
    for (const z of zones) { z.top = z.el.offsetTop; z.bottom = z.top + z.el.offsetHeight; }
    fade();
  };
  // The look to aim for: each section counts by how much of the screen it fills right now.
  const goal = { alpha: 1, x: 0.9, size: 1.3 };
  const aim = () => {
    const y0 = window.scrollY, y1 = y0 + window.innerHeight;
    let sum = 0, a = 0, x = 0, size = 0;
    for (const z of zones) {
      const w = Math.max(0, Math.min(y1, z.bottom) - Math.max(y0, z.top));
      sum += w; a += w * z.look.alpha; x += w * z.look.x; size += w * z.look.size;
    }
    if (sum > 0) { goal.alpha = a / sum; goal.x = x / sum; goal.size = size / sum; }
  };
  const fade = () => {
    // The ribbon rises out of the dark foot of the hero, where the painted ribbon slips behind
    // the mountains, and is only fully there well below it. The fade is drawn by the ribbon
    // itself, so scrolling doesn't make the browser redo a mask every frame.
    const vh = window.innerHeight;
    const top = heroBottom - window.scrollY;
    const from = top - heroH * 0.16;
    ribbon.state.fadeTop = from / vh;
    ribbon.state.fadeBottom = (top + vh * 0.3) / vh;
    // While the hero still fills the screen the ribbon is invisible, so it doesn't draw at all.
    // At the very top of the page it rests completely, then eases in over the first bit of scrolling.
    ribbon.state.gate = Math.min(1, window.scrollY / (vh * 0.12));
    ribbon.state.hidden = from >= vh || ribbon.state.gate <= 0;
    aim();
  };
  // Ease toward the goal a little every frame, so the ribbon glides between looks.
  let lastT = performance.now();
  const glide = (now) => {
    const k = 1 - Math.exp(-Math.min(0.05, (now - lastT) / 1000) * 3.5);
    lastT = now;
    const st = ribbon.state;
    // A phone has no empty side to park it in: keep it a slim, fainter strip on the right edge.
    st.squeeze = narrow.matches ? 0.5 : 1;
    st.xNarrow = 0.98;
    st.alpha += ((narrow.matches ? goal.alpha * 0.6 : goal.alpha) - st.alpha) * k;
    st.x += (goal.x - st.x) * k;
    st.size += (goal.size - st.size) * k;
    requestAnimationFrame(glide);
  };
  measure();
  Object.assign(ribbon.state, goal);
  ribbon.state.sway = 0.025;   // only a slight weave; each section sets where it sits
  requestAnimationFrame(glide);
  window.addEventListener('scroll', fade, { passive: true });
  window.addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
}

/* ---------- Hero: the painted ribbon flows, the bubbles rise ---------- */
// Same approved image, drawn on a canvas so the ribbon's surface can move.
// If it can't run (or the visitor prefers no motion) the still image stays, bubbles and all.
const heroNarrow = window.matchMedia('(max-width: 1000px)');
window.__heroFlow = switchedOff.includes('hero') ? null : initHeroFlow($('#hero-flow'), '/art/hero-clean.webp', {
  posX: () => (heroNarrow.matches ? 0.64 : 0.5),
  boost: liftNow,
  onReady: (flow) => { window.__bubbles = initBubbles($('#hero-bubbles'), flow, '/art/hero.webp', { boost: liftNow }); },
});
/* ---------- Buttons: a few hero bubbles float off the button on click ---------- */
// Each one is a small window onto a painted hero bubble. They leave from the button's top edge,
// rise slowly with a little sway, and pop one at a time with the same white ring the hero bubbles use.
// Shown even with reduced motion: it is small and only happens on a click.
document.addEventListener('pointerdown', (e) => {
  const btn = e.target.closest?.('.btn, .nav__cta');
  if (!btn) return;
  btn.classList.remove('is-popped');
  void btn.offsetWidth;
  btn.classList.add('is-popped');
  const r = btn.getBoundingClientRect();
  const dark = !!btn.closest('.dark');
  const n = r.width < 190 ? 4 : 5;
  const first = Math.floor(Math.random() * PAINTED_BUBBLES.length);
  const sizes = [34, 20, 28, 16, 23];
  for (let i = 0; i < n; i++) {
    const spec = PAINTED_BUBBLES[(first + i) % PAINTED_BUBBLES.length];   // a different painting each
    const d = sizes[i] * (0.9 + Math.random() * 0.25);
    const k = d / (spec.r * 2);
    // Spread along the top edge, one per slot, so they never start in a clump.
    const x = r.left + r.width * (0.12 + (i + 0.2 + Math.random() * 0.6) * 0.76 / n);
    const y = r.top + d * 0.15;
    const rise = 14 + Math.random() * 14;   // stays below the text above the button
    const sway = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 6);
    const life = 850 + Math.random() * 550;
    const wait = Math.random() * 160;

    const el = document.createElement('span');
    el.className = dark ? 'pop pop--dark' : 'pop';
    el.style.cssText = `left:${x + window.scrollX - d / 2}px;top:${y + window.scrollY - d / 2}px;width:${d}px;height:${d}px`;
    const skin = document.createElement('span');
    skin.className = 'pop__skin';
    skin.style.cssText = `background-image:url('/art/hero.webp');background-size:${IMG_W * k}px ${IMG_H * k}px;background-position:${-(spec.x - spec.r) * k}px ${-(spec.y - spec.r) * k}px`;
    const ring = document.createElement('span');
    ring.className = 'pop__ring';
    el.append(skin, ring);
    document.body.append(el);

    el.animate([
      { transform: 'translate(0, 0) scale(.4)', opacity: 0 },
      { transform: `translate(${sway * 0.5}px, ${-rise * 0.2}px) scale(1)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${-sway * 0.4}px, ${-rise * 0.62}px) scale(1)`, opacity: 1, offset: 0.62 },
      { transform: `translate(${sway}px, ${-rise}px) scale(1)`, opacity: 1 },
    ], { duration: life, delay: wait, easing: 'cubic-bezier(.3, .6, .4, 1)', fill: 'both' })
      .finished.then(() => {
        skin.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.2, .9, .3, 1.4)', fill: 'forwards' });
        return ring.animate([{ transform: 'scale(.9)', opacity: .9 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 320, easing: 'ease-out', fill: 'forwards' }).finished;
      })
      .catch(() => {})
      .then(() => el.remove());
    setTimeout(() => el.remove(), 2600);   // never leave one behind
  }
}, { passive: true });

// A button that jumps to another section waits a beat first, so the bubbles are seen leaving it.
// Without this the page jumps away at once and the bubbles are never seen.
document.addEventListener('click', (e) => {
  const btn = e.target.closest?.('a.btn[href^="#"], a.nav__cta[href^="#"]');
  if (!btn || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const target = document.getElementById(btn.getAttribute('href').slice(1));
  if (!target) return;
  e.preventDefault();
  setTimeout(() => {
    history.pushState(null, '', btn.getAttribute('href'));
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, 320);
});
