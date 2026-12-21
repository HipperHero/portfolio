const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function escapeHtml(value) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, c => map[c]);
}

const Site = {
  lang: 'en',
  halted: false,
  pointer: { x: 0, y: 0 },
  latchedSkills: new Set(),
  languageHooks: [],
  haltHooks: [],
};

function lookup(obj, path) {
  return path.split('.').reduce((node, key) => (node == null ? node : node[key]), obj);
}

function t(path) {
  const value = lookup(TEXT[Site.lang], path);
  return value == null ? (lookup(TEXT.en, path) ?? '') : value;
}

function fillIn(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
}

function orPlaceholder(value, hint) {
  return value || `<span class="tbd">${escapeHtml(hint || t('fill'))}</span>`;
}

function applyLanguage() {
  document.documentElement.lang = Site.lang;
  $$('[data-t]').forEach(el => { el.innerHTML = t(el.dataset.t); });
  $$('[data-config]').forEach(el => { el.textContent = CONFIG[el.dataset.config] || ''; });

  const button = $('#lang-switch');
  button.textContent = t('langButton');
  button.setAttribute('aria-label', t('langLabel'));

  Site.languageHooks.forEach(hook => hook());
}

function initLanguage() {
  const button = $('#lang-switch');
  button.hidden = !CONFIG.showLanguageButton;

  Site.lang = CONFIG.defaultLang === 'ro' ? 'ro' : 'en';

  if (CONFIG.showLanguageButton) {
    try {
      const saved = localStorage.getItem('site-lang');
      if (saved === 'en' || saved === 'ro') Site.lang = saved;
    } catch (e) { }
  }

  button.addEventListener('click', () => {
    Site.lang = Site.lang === 'en' ? 'ro' : 'en';
    try { localStorage.setItem('site-lang', Site.lang); } catch (e) { }
    applyLanguage();
  });
}

function runBoot() {
  const screen = $('#boot');
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    screen.classList.add('done');
    setTimeout(() => screen.remove(), 700);
  };

  $('#boot-skip').addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Enter' && !finished) finish(); });

  if (reducedMotion) {
    finish();
    return;
  }

  const steps = t('boot.steps');
  const log = $('#boot-log');
  let i = 0;

  const nextLine = () => {
    if (finished) return;
    if (i >= steps.length) {
      setTimeout(finish, 450);
      return;
    }
    const line = document.createElement('div');
    line.textContent = steps[i][0];
    const result = document.createElement('b');
    result.textContent = steps[i][1];
    line.append(result);
    log.append(line);
    i++;
    $('#boot-progress').style.width = `${(i / steps.length) * 100}%`;
    setTimeout(nextLine, 230 + Math.random() * 170);
  };

  setTimeout(nextLine, 300);
}

function initPointer() {
  addEventListener('pointermove', e => {
    Site.pointer.x = (e.clientX / innerWidth) * 2 - 1;
    Site.pointer.y = (e.clientY / innerHeight) * 2 - 1;
  });

  if (!matchMedia('(pointer: fine)').matches) return;

  document.body.classList.add('fine-pointer');
  const lineX = $('.cross-x');
  const lineY = $('.cross-y');
  const label = $('.cross-label');
  const pad = n => String(Math.round(n)).padStart(4, '0');

  addEventListener('pointermove', e => {
    lineX.style.transform = `translateY(${e.clientY}px)`;
    lineY.style.transform = `translateX(${e.clientX}px)`;
    label.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`;
    label.textContent = `X ${pad(e.clientX)}  Y ${pad(e.clientY)}`;
  });
}

function initScanTime() {
  setInterval(() => {
    if (!Site.halted) $('#scan-time').textContent = (3 + Math.random() * 1.6).toFixed(1);
  }, 600);
}

function setHalted(halted) {
  Site.halted = halted;
  document.body.classList.toggle('halted', halted);
  $('#run-mode').textContent = halted ? 'STOP' : 'RUN';
  Site.haltHooks.forEach(hook => hook(halted));
  if (halted) $('#alarm-reset').focus();
}

function initEStop() {
  $('#btn-estop').addEventListener('click', () => setHalted(true));
  $('#alarm-reset').addEventListener('click', () => setHalted(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && Site.halted) setHalted(false); });
}

function isWinter() {
  const forced = new URLSearchParams(location.search);
  if (forced.has('snow')) return true;
  if (forced.has('bubbles')) return false;
  return [11, 0, 1].includes(new Date().getMonth());
}

function initBubbles() {
  const canvas = $('#bubbles');
  const ctx = canvas.getContext('2d');
  const snow = isWinter();
  let width = 0;
  let height = 0;
  let mouseX = -999;
  let mouseY = -999;

  const particles = Array.from({ length: snow ? 160 : 70 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: snow ? 0.8 + Math.random() * 2.6 : 1 + Math.random() * 3.2,
    speed: snow ? 0.25 + Math.random() * 0.5 : 0.15 + Math.random() * 0.45,
    wobble: Math.random() * 6.28,
    spin: Math.random() * 6.28,
  }));

  const resize = () => {
    const ratio = Math.min(devicePixelRatio, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { mouseX = e.clientX; mouseY = e.clientY; });

  function bubble(x, y, p) {
    ctx.beginPath();
    ctx.arc(x, y, p.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(86, 180, 255, ${0.16 + p.radius * 0.05})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function flake(x, y, p) {
    const alpha = 0.4 + p.radius * 0.15;
    if (p.radius < 2.2) {
      ctx.beginPath();
      ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 244, 255, ${alpha})`;
      ctx.fill();
      return;
    }
    const arm = p.radius * 1.9;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.spin);
    ctx.strokeStyle = `rgba(235, 244, 255, ${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, arm);
      ctx.moveTo(0, arm * 0.55);
      ctx.lineTo(arm * 0.25, arm * 0.8);
      ctx.moveTo(0, arm * 0.55);
      ctx.lineTo(-arm * 0.25, arm * 0.8);
    }
    ctx.stroke();
    ctx.restore();
  }

  let last = performance.now();
  const draw = now => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!Site.halted && !document.hidden) {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reducedMotion) {
          if (snow) {
            p.y += p.speed * dt * 0.09;
            p.spin += dt * 0.4;
          } else {
            p.y -= p.speed * dt * 0.12;
          }
        }
        p.wobble += dt * (snow ? 0.7 : 1);
        if (snow && p.y > 1.03) { p.y = -0.03; p.x = Math.random(); }
        if (!snow && p.y < -0.03) { p.y = 1.03; p.x = Math.random(); }

        let x = p.x * width + Math.sin(p.wobble) * (snow ? 18 : 8);
        let y = p.y * height;

        const dx = x - mouseX;
        const dy = y - mouseY;
        const dist = Math.hypot(dx, dy);
        if (dist < 110) {
          const push = ((110 - dist) / 110) * 26;
          x += (dx / dist) * push;
          y += (dy / dist) * push;
        }

        if (snow) flake(x, y, p);
        else bubble(x, y, p);
      }
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
