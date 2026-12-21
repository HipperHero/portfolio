const Nav = (() => {
  const order = Rack.MODULES.map(m => m.id);
  const sections = {};
  let state = 'intro';
  let current = null;

  function register(id, handlers) {
    sections[id] = handlers;
  }

  function updateHeader() {
    const where = $('#where');
    if (state !== 'open') {
      where.textContent = t('nav.overview');
      return;
    }
    const slot = order.indexOf(current) + 1;
    where.innerHTML = `${escapeHtml(t('nav.slot'))} <b>${slot}</b> / ${escapeHtml(t(`modules.${current}.title`))}`;
    $('#panel-slot').innerHTML = `${escapeHtml(t('nav.slot'))} ${slot} · <b>${escapeHtml(t(`modules.${current}.title`))}</b> · ${escapeHtml(t(`modules.${current}.tag`))}`;
  }

  function setState(newState) {
    state = newState;
    document.body.dataset.state = newState;
    $('#panel').setAttribute('aria-hidden', String(newState !== 'open'));
  }

  function showIntro() {
    leaveCurrent();
    setState('intro');
    Rack.setState('intro');
    setHash('');
    updateHeader();
  }

  function showRack() {
    leaveCurrent();
    setState('explore');
    Rack.setState('explore');
    setHash('');
    updateHeader();
  }

  function open(id) {
    if (!sections[id]) return;
    if (state === 'open' && current === id) return;

    leaveCurrent();
    current = id;
    setState('open');
    Rack.setState('open', id);

    $('#panel').dataset.sec = id;
    $$('.sec').forEach(sec => sec.classList.toggle('active', sec.dataset.sec === id));
    $('#panel-body').scrollTop = 0;
    sections[id].enter?.();

    setHash(id);
    updateHeader();
  }

  function leaveCurrent() {
    if (current && sections[current]) sections[current].leave?.();
    if (state === 'open') current = null;
  }

  function step(direction) {
    const i = order.indexOf(current);
    open(order[(i + direction + order.length) % order.length]);
  }

  function setHash(id) {
    const wanted = id ? `#${id}` : '';
    if (location.hash !== wanted) {
      history.replaceState(null, '', wanted || location.pathname + location.search);
    }
  }

  function fromHash() {
    const id = location.hash.slice(1);
    if (order.includes(id)) open(id);
  }

  function init() {
    $('#open-rack').addEventListener('click', showRack);
    $('#close-rack').addEventListener('click', showIntro);
    $('#panel-back').addEventListener('click', showRack);
    $('#panel-prev').addEventListener('click', () => step(-1));
    $('#panel-next').addEventListener('click', () => step(1));

    document.addEventListener('click', e => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      e.preventDefault();
      const id = link.getAttribute('href').slice(1);
      if (order.includes(id)) open(id);
      else showIntro();
    });

    addEventListener('keydown', e => {
      if (Site.halted || e.target.closest('input, textarea')) return;
      if (state === 'open') {
        if (e.key === 'Escape') showRack();
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      } else if (state === 'intro' && (e.key === 'ArrowDown' || e.key === 'PageDown')) {
        showRack();
      } else if (state === 'explore' && (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Escape')) {
        showIntro();
      }
    });

    addEventListener('hashchange', fromHash);
    Site.languageHooks.push(updateHeader);
  }

  return {
    init,
    register,
    open,
    showRack,
    showIntro,
    fromHash,
    get current() { return state === 'open' ? current : null; },
  };
})();

Nav.register('about', (() => {
  let words = [];
  let timer = null;

  function render() {
    const text = $('#about-words');
    text.innerHTML = t('about.text').replace(/(<em>.*?<\/em>|[^\s<]+)/g, '<span>$1</span>');
    words = $$('span', text);
    $('#about-badges').innerHTML = t('about.badges').map(([big, small]) => `<div><b>${big}</b>${small}</div>`).join('');
  }
  Site.languageHooks.push(render);

  return {
    enter() {
      words.forEach(w => w.classList.remove('lit'));
      let i = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        if (Site.halted) return;
        if (i >= words.length) { clearInterval(timer); return; }
        words[i++].classList.add('lit');
      }, reducedMotion ? 0 : 70);
    },
    leave() { clearInterval(timer); },
  };
})());

Nav.register('studies', (() => {
  const PROGRAM = [
    [{ need: 'no', op: '%I0.0' }, { need: 'coil', op: '%Q0.0' }],
    [{ need: 'no', op: '%Q0.0' }, { need: 'nc', op: '%M0.0' }, { need: 'ctu', op: 'C1', count: 8 }, { need: 'coil', op: '%Q0.1' }],
    [{ need: 'no', op: '%Q0.1' }, { need: 'no', op: '%I1.0' }, { need: 'set', op: '%Q0.2' }],
    [{ need: 'no', op: '%Q0.2' }, { need: 'ton', op: 'T1', count: 2 }, { need: 'coil', op: '%Q0.3' }],
    [{ need: 'no', op: '%Q0.3' }, { need: 'no', op: '%I1.1' }, { need: 'set', op: '%Q0.4' }],
    [{ need: 'no', op: '%Q0.4' }, { need: 'no', op: '%I1.2' }, { need: 'coil', op: '%Q0.5' }],
  ];
  const TOOLS = ['no', 'nc', 'coil', 'set', 'ton', 'ctu'];
  const OUTPUTS = ['coil', 'set'];

  const UI = {
    en: {
      title: 'Write the program. Unlock the journey.',
      intro: 'Think of my journey as an autonomous site, where every step of my path is a network. To explore it, dive into the programming and put the right parts on the rung—get the logic right, the coil turns on, and the next chapter opens. If you do not feel like solving it, there is always a skip button to auto-complete, though I hope you enjoy the challenge!',
      hint: 'Drag a part onto a dashed box, or click a part and then the box. Click a placed part to take it out. The labels under the boxes are your clues.',
      dropHere: 'drop here',
      tools: {
        no:   { name: 'NO contact',  desc: 'Normally open. Lets the current through when its condition is true.' },
        nc:   { name: 'NC contact',  desc: 'Normally closed. Lets the current through while its condition is false.' },
        coil: { name: 'Coil',        desc: 'The output. On while the current reaches it, off when it doesn’t.' },
        set:  { name: 'Set coil',    desc: 'Turns the output on and keeps it on, even if the current stops.' },
        ton:  { name: 'Timer TON',   desc: 'Waits a set time, then lets the current through.' },
        ctu:  { name: 'Counter CTU', desc: 'Counts up, and lets the current through when it reaches its value.' },
      },
      compiling: 'Compiling NW {n}…',
      ok: 'NW {n}: 0 errors, 0 warnings.',
      coilOn: '{op} = TRUE',
      wrong: {
        coilInContact: 'A coil in the middle of the rung? Outputs go at the right end.',
        contactInCoil: 'This rung needs an output at the end, not another contact.',
        generic: '{op} expects a {need}, not a {got}.',
      },
      locked: 'Locked',
      lockedText: 'Program this network to unlock this chapter.',
      next: 'Next network →',
      highlightsTitle: 'What I took from it',
      auto: 'Auto-complete (I’m in a hurry)',
      download: 'Download to PLC',
      downloadNeed: 'Finish all the networks to download the program.',
      downloadLog: ['Checking the hardware configuration…', 'Compiling OB1: 6 networks…', '0 errors, 0 warnings.', 'Loading to device…', 'Starting the CPU…'],
      running: 'CPU in RUN. The whole program runs, and this is where I am today.',
      networks: [
        { short: 'High school', names: ['Curious', 'High school'], wrong: ['', ''] },
        { short: 'College', names: ['High school', 'Gave up', '8 semesters', 'College'],
          wrong: ['', 'With a NO contact here, you’d only finish college if you gave up. Try an NC.', 'Somebody has to count the semesters. This needs a counter.', ''] },
        { short: 'Bachelor’s', names: ['College', 'Thesis defended', 'Bachelor’s'],
          wrong: ['', '', 'A normal coil drops out when the input does. A degree stays: use a Set coil.'] },
        { short: 'Master’s', names: ['Bachelor’s', '2 years', 'Master’s'],
          wrong: ['', 'Two years don’t pass by themselves. Use a timer.', ''] },
        { short: 'Master’s degree', names: ['Master’s', 'Dissertation defended', 'Degree'],
          wrong: ['', '', 'Still a degree, so it still needs a Set coil.'] },
        { short: 'Today', names: ['Degree', 'Hired', 'Engineer'], wrong: ['', '', ''] },
      ],
    },
    ro: {
      title: 'Scrie programul. Descoperă drumul.',
      intro: 'Fiecare pas din drumul meu e un network. Pune piesele potrivite pe treaptă: când logica e corectă, bobina se aprinde și capitolul se deschide.',
      hint: 'Trage o piesă într-o casetă punctată sau dă clic pe piesă și apoi pe casetă. Clic pe o piesă pusă o scoate. Etichetele de sub casete sunt indiciile tale.',
      dropHere: 'pune aici',
      tools: {
        no:   { name: 'Contact NO', desc: 'Normal deschis. Lasă curentul să treacă atunci când condiția lui e adevărată.' },
        nc:   { name: 'Contact NC', desc: 'Normal închis. Lasă curentul să treacă cât timp condiția lui e falsă.' },
        coil: { name: 'Bobină',     desc: 'Ieșirea. Pornită cât timp ajunge curentul la ea, oprită altfel.' },
        set:  { name: 'Bobină Set', desc: 'Pornește ieșirea și o ține pornită, chiar dacă dispare curentul.' },
        ton:  { name: 'Timer TON',  desc: 'Așteaptă un timp stabilit, apoi lasă curentul să treacă.' },
        ctu:  { name: 'Contor CTU', desc: 'Numără în sus și lasă curentul să treacă când ajunge la valoarea lui.' },
      },
      compiling: 'Compilez NW {n}…',
      ok: 'NW {n}: 0 erori, 0 avertismente.',
      coilOn: '{op} = TRUE',
      wrong: {
        coilInContact: 'O bobină în mijlocul treptei? Ieșirile stau la capătul din dreapta.',
        contactInCoil: 'Treapta are nevoie de o ieșire la capăt, nu de încă un contact.',
        generic: '{op} cere {need}, nu {got}.',
      },
      locked: 'Blocat',
      lockedText: 'Programează acest network ca să deblochezi capitolul.',
      next: 'Network-ul următor →',
      highlightsTitle: 'Ce am luat de acolo',
      auto: 'Completează automat (mă grăbesc)',
      download: 'Download în PLC',
      downloadNeed: 'Termină toate network-urile ca să încarci programul.',
      downloadLog: ['Verific configurația hardware…', 'Compilez OB1: 6 network-uri…', '0 erori, 0 avertismente.', 'Încarc în dispozitiv…', 'Pornesc CPU-ul…'],
      running: 'CPU în RUN. Tot programul rulează și aici sunt astăzi.',
      networks: [
        { short: 'Liceul', names: ['Curios', 'Liceul'], wrong: ['', ''] },
        { short: 'Facultatea', names: ['Liceul', 'Am renunțat', '8 semestre', 'Facultatea'],
          wrong: ['', 'Cu un contact NO aici, ai termina facultatea doar dacă renunți. Încearcă un NC.', 'Cineva trebuie să numere semestrele. Aici trebuie un contor.', ''] },
        { short: 'Licența', names: ['Facultatea', 'Licență susținută', 'Licența'],
          wrong: ['', '', 'O bobină normală cade când cade intrarea. O diplomă rămâne: folosește o bobină Set.'] },
        { short: 'Masterul', names: ['Licența', '2 ani', 'Masterul'],
          wrong: ['', 'Doi ani nu trec singuri. Folosește un timer.', ''] },
        { short: 'Diploma de master', names: ['Masterul', 'Disertație susținută', 'Diploma'],
          wrong: ['', '', 'Tot o diplomă, deci tot o bobină Set.'] },
        { short: 'Azi', names: ['Diploma', 'Angajat', 'Inginer'], wrong: ['', '', ''] },
      ],
    },
  };
  const ui = key => lookup(UI[Site.lang] || UI.en, key) ?? lookup(UI.en, key) ?? '';

  TEXT.en.modules.studies = { tag: 'CPU', title: 'Studies' };
  if (TEXT.ro?.modules) TEXT.ro.modules.studies = { tag: 'CPU', title: 'Studii' };

  function step(i) {
    const own = TEXT[Site.lang]?.studies?.steps || TEXT.en.studies?.steps || [];
    const chapter = own[i] || {};
    const net = ui('networks')[i] || {};
    return { ...chapter, short: chapter.short || net.short, title: chapter.title || net.short, names: net.names, wrong: net.wrong };
  }

  const placed = PROGRAM.map(rung => rung.map(() => null));
  const solved = PROGRAM.map(() => false);
  let current = 0;
  let picked = null;
  let download = 'idle';
  let logLines = [];
  let run = 0;

  const rungEl = $('#rung-edit');
  const consoleEl = $('#plc-console');

  const sleep = ms => new Promise(resolve => setTimeout(resolve, reducedMotion ? 0 : ms));

  async function wait(ms, id) {
    await sleep(ms);
    while (Site.halted && id === run) await sleep(200);
    return id === run;
  }

  const solvedCount = () => solved.filter(Boolean).length;
  const unlocked = i => i === 0 || solved[i - 1];

  function symbol(tool, box = {}) {
    const wire = 'M0 25H30M60 25H90';
    const shapes = {
      no: `<path d="${wire}M30 10V40M60 10V40"/>`,
      nc: `<path d="${wire}M30 10V40M60 10V40M36 40L54 10"/>`,
      coil: `<path d="M0 25H32M58 25H90M38 9Q27 25 38 41M52 9Q63 25 52 41"/>`,
      set: `<path d="M0 25H32M58 25H90M38 9Q27 25 38 41M52 9Q63 25 52 41"/><text x="45" y="30">S</text>`,
      ton: `<path d="M0 25H20M70 25H90"/><rect x="20" y="5" width="50" height="40"/><text x="45" y="23">TON</text><text class="small" x="45" y="38">${box.count ? 'T#' + box.count + 'Y' : 'PT'}</text>`,
      ctu: `<path d="M0 25H20M70 25H90"/><rect x="20" y="5" width="50" height="40"/><text x="45" y="23">CTU</text><text class="small" x="45" y="38">PV ${box.count || ''}</text>`,
    };
    return `<svg viewBox="0 0 90 50" aria-hidden="true">${shapes[tool]}</svg>`;
  }

  function say(lines, kind = '') {
    consoleEl.innerHTML = [].concat(lines).map(line => `<div class="${kind}">${line}</div>`).join('');
  }

  function renderToolbox() {
    $('#toolbox').innerHTML = TOOLS.map(tool => `
      <button class="tool${picked === tool ? ' picked' : ''}" data-tool="${tool}">
        ${symbol(tool)}<span class="tool-text"><b>${ui('tools.' + tool + '.name')}</b><small>${ui('tools.' + tool + '.desc')}</small></span>
      </button>`).join('');
  }

  function renderJourney() {
    const done = solvedCount();
    $('#journey').style.setProperty('--steps', PROGRAM.length);
    $('#journey').innerHTML = `
      <div class="pipe"><i style="width:${(Math.max(0, done - 1) / (PROGRAM.length - 1)) * 100}%"></i></div>
      ${PROGRAM.map((_, i) => `
        <button class="stn${solved[i] ? ' done' : ''}${i === current ? ' here' : ''}" data-i="${i}" ${unlocked(i) ? '' : 'disabled'}>
          <span class="dot"></span><span class="lbl">${step(i).short || ''}</span>
        </button>`).join('')}`;
  }

  function renderRung() {
    const names = step(current).names || [];
    const parts = PROGRAM[current].map((box, j) => {
      const tool = placed[current][j];
      return `
        <i class="wire"></i>
        <div class="slot${tool ? ' filled' : ''}" data-j="${j}">
          <span class="op">${box.op}</span>
          <div class="sym">${tool ? symbol(tool, box) : `<span class="empty">${ui('dropHere')}</span>`}</div>
          <span class="nm">${names[j] || ''}</span>
          <span class="val"></span>
        </div>`;
    });
    rungEl.innerHTML = `<span class="nw">NW ${current + 1}</span><div class="rung-line">${parts.join('')}<i class="wire"></i></div>`;
    rungEl.classList.toggle('solved', solved[current]);
    if (solved[current]) {
      $$('.wire, .slot', rungEl).forEach(el => el.classList.add('hot'));
      showCountersDone();
    }
  }

  const liveValue = (box, k) => `${box.need === 'ton' ? 'ET' : 'CV'} = ${k}`;

  function showCountersDone() {
    PROGRAM[current].forEach((box, j) => {
      if (box.count) $$('.slot', rungEl)[j].querySelector('.val').textContent = liveValue(box, box.count);
    });
  }

  function renderStory() {
    const story = $('#story');
    $('.sec[data-sec="studies"]').classList.toggle('reading', solved[current] || download !== 'idle');
    if (download !== 'idle') {
      story.innerHTML = `
        <div class="dl-log">${logLines.map(line => `<div>${line}</div>`).join('')}</div>
        <div class="dl-bar"><i style="width:${(logLines.length / ui('downloadLog').length) * 100}%"></i></div>
        ${download === 'done' ? `<div class="cpu-mode"><span class="stop">STOP</span> → <span class="run">RUN</span></div><p>${ui('running')}</p>` : ''}`;
    } else if (solved[current]) {
      const s = step(current);
      const paragraphs = [].concat(s.text || []).map(p => `<p>${p}</p>`).join('');
      const highlights = (s.highlights || []).filter(Boolean);
      const meta = [s.when, s.place].filter(Boolean).join(' · ');
      story.innerHTML = `
        <article class="chapter">
          <div class="ch-main">
            <span class="when">NW ${current + 1}${meta ? ' · ' + meta : ''}</span>
            <h3>${s.title || ''}</h3>
            ${paragraphs}
          </div>
          <div class="ch-side">
            ${highlights.length ? `<h4>${ui('highlightsTitle')}</h4>
              <ul class="highlights">${highlights.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
            <ul class="tags">${(s.tags || []).map(tag => `<li>${tag}</li>`).join('')}</ul>
            ${current < PROGRAM.length - 1 ? `<button class="plc-btn next" id="career-next">${ui('next')}</button>` : ''}
          </div>
        </article>`;
    } else {
      story.innerHTML = `
        <span class="when">NW ${current + 1} · ${ui('locked')}</span>
        <h3 class="locked">? ? ?</h3>
        <p>${ui('lockedText')}</p>`;
    }

    const all = solvedCount() === PROGRAM.length;
    $('#career-auto').hidden = all;
    const dl = $('#career-download');
    dl.disabled = !all || download !== 'idle';
    dl.title = all ? '' : ui('downloadNeed');
    dl.hidden = download === 'done';
  }

  function renderAll() {
    $('#studies-title').innerHTML = ui('title');
    $('#studies-intro').innerHTML = ui('intro');
    $('#tool-hint').innerHTML = ui('hint');
    $('#career-auto').textContent = ui('auto');
    $('#career-download').textContent = ui('download');
    renderToolbox();
    renderJourney();
    renderRung();
    renderStory();
  }

  function place(j, tool) {
    if (solved[current]) return;
    run++;
    placed[current][j] = tool;
    picked = null;
    renderAll();
    if (placed[current].every(Boolean)) compile(current);
    else say('');
  }

  $('#toolbox').addEventListener('pointerdown', e => {
    const button = e.target.closest('.tool');
    if (!button) return;
    const tool = button.dataset.tool;
    const start = { x: e.clientX, y: e.clientY };
    let ghost = null;

    const move = ev => {
      if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6) {
        ghost = document.createElement('div');
        ghost.className = 'tool-ghost';
        ghost.innerHTML = symbol(tool);
        document.body.appendChild(ghost);
      }
      if (ghost) {
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
        $$('.slot', rungEl).forEach(s => s.classList.remove('over'));
        document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.slot')?.classList.add('over');
      }
    };
    const up = ev => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (ghost) {
        ghost.remove();
        const slot = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('#rung-edit .slot');
        if (slot) place(Number(slot.dataset.j), tool);
        else renderRung();
      } else {
        picked = picked === tool ? null : tool;
        renderToolbox();
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    e.preventDefault();
  });

  rungEl.addEventListener('click', e => {
    const slot = e.target.closest('.slot');
    if (!slot || solved[current]) return;
    const j = Number(slot.dataset.j);
    if (picked) place(j, picked);
    else if (placed[current][j]) place(j, null);
  });

  $('#journey').addEventListener('click', e => {
    const stn = e.target.closest('.stn');
    if (!stn || stn.disabled) return;
    go(Number(stn.dataset.i));
  });

  $('#story').addEventListener('click', e => {
    if (e.target.id === 'career-next') go(current + 1);
  });

  function go(i) {
    run++;
    current = i;
    picked = null;
    say('');
    renderAll();
  }

  function errorFor(i, j) {
    const box = PROGRAM[i][j];
    const got = placed[i][j];
    const custom = (step(i).wrong || [])[j];
    if (custom) return custom;
    if (OUTPUTS.includes(got) && !OUTPUTS.includes(box.need)) return ui('wrong.coilInContact');
    if (!OUTPUTS.includes(got) && OUTPUTS.includes(box.need)) return ui('wrong.contactInCoil');
    return fillIn(ui('wrong.generic'), {
      op: box.op, need: ui('tools.' + box.need + '.name'), got: ui('tools.' + got + '.name'),
    });
  }

  async function compile(i) {
    const id = ++run;
    const n = i + 1;
    say(fillIn(ui('compiling'), { n }), 'dim');
    if (!await wait(450, id)) return;

    const bad = PROGRAM[i].map((_, j) => j).filter(j => placed[i][j] !== PROGRAM[i][j].need);
    if (bad.length) {
      say(`NW ${n}: ${errorFor(i, bad[0])}`, 'err');
      bad.forEach(j => $$('.slot', rungEl)[j].classList.add('bad'));
      return;
    }
    say(fillIn(ui('ok'), { n }), 'ok');
    energize(i, id, false);
  }

  async function energize(i, id, fast) {
    const pace = fast ? 45 : 160;
    const pieces = $$('.wire, .slot', rungEl);
    for (const piece of pieces) {
      const box = piece.classList.contains('slot') ? PROGRAM[i][Number(piece.dataset.j)] : null;

      if (box?.count) {
        const val = piece.querySelector('.val');
        for (let k = 1; k <= box.count; k++) {
          val.textContent = liveValue(box, k);
          if (!await wait(fast ? 40 : (box.need === 'ton' ? 320 : 170), id)) return;
        }
      }
      piece.classList.add('hot');
      if (!await wait(pace, id)) return;
    }

    solved[i] = true;
    say([consoleEl.textContent, fillIn(ui('coilOn'), { op: PROGRAM[i].at(-1).op })].filter(Boolean), 'ok');
    rungEl.classList.add('solved');
    renderJourney();
    renderStory();
  }

  $('#career-auto').addEventListener('click', async () => {
    const id = ++run;
    for (let i = 0; i < PROGRAM.length; i++) {
      if (solved[i]) continue;
      current = i;
      placed[i] = PROGRAM[i].map(box => box.need);
      renderAll();
      say(fillIn(ui('ok'), { n: i + 1 }), 'ok');
      await energize(i, id, true);
      if (id !== run) return;
      if (!await wait(350, id)) return;
    }
  });

  $('#career-download').addEventListener('click', async () => {
    const id = ++run;
    download = 'running';
    logLines = [];
    renderStory();
    for (const line of ui('downloadLog')) {
      if (!await wait(650, id)) { download = 'idle'; renderStory(); return; }
      logLines.push(line);
      renderStory();
    }
    if (!await wait(500, id)) { download = 'idle'; renderStory(); return; }
    download = 'done';
    renderStory();
  });

  Site.languageHooks.push(renderAll);

  return {
    enter() {
      renderAll();
    },
    leave() {
      run++;
      if (!solved[current]) say('');
    },
  };
})());

Nav.register('work', (() => {
  const svg = $('#schematic');
  const card = $('#path-card');
  const COLUMNS = [240, 420, 600, 800];
  const LAST = COLUMNS.length - 1;
  const TAGS = ['-K1', '-K2', '-K3', '-H1'];
  const TOP = 70;
  const BOTTOM = 560;
  const CONTACT1 = [150, 200];
  const CONTACT2 = [270, 320];
  const COIL = [410, 460];

  let progress = 0;
  let goal = 0;
  let active = false;
  let shownPath = -1;
  let viewBox = [0, 0, 1000, 640];

  function build() {
    const s = t('work.sheet');
    let h = `<rect x="6" y="6" width="988" height="628" fill="none" stroke="#1b2024" stroke-width="1.5"/>`;
    for (let i = 0; i < 8; i++) h += `<text class="small" x="${40 + i * 120}" y="24">${i}</text>`;
    h += `<path class="w" d="M6 32H994" stroke-width="1"/>`;
    COLUMNS.forEach((x, i) => { h += `<rect class="column" id="col${i}" x="${x - 60}" y="36" width="120" height="${BOTTOM - 30}"/>`; });

    h += `<path class="w plus" d="M90 ${TOP}H900"/><path class="w minus" d="M90 ${BOTTOM}H900"/>`;
    h += `<path class="w" d="M90 ${TOP}V280M90 340V${BOTTOM}"/>`;
    h += `<circle cx="90" cy="310" r="30" fill="#eef1ec" stroke="#1b2024" stroke-width="2.6"/>`;
    h += `<path class="w" d="M76 302h28M90 290v24M78 324h24" stroke-width="2"/>`;
    h += `<text class="tag" x="36" y="250">-G1</text><text class="desc" x="22" y="390">${escapeHtml(s.supply)}</text>`;
    h += `<text class="small" x="906" y="${TOP + 5}">L+</text><text class="small" x="906" y="${BOTTOM + 5}">M</text>`;
    h += `<path class="flow on" d="M90 ${TOP}H${COLUMNS[0]}"/>`;

    COLUMNS.forEach((x, i) => {
      const isLamp = i === LAST;
      h += `<path class="w" d="M${x} ${TOP}V${CONTACT1[0]}M${x} ${CONTACT1[1]}V${CONTACT2[0]}M${x} ${CONTACT2[1]}V${COIL[0]}M${x} ${COIL[1]}V${BOTTOM}"/>`;
      h += `<circle cx="${x}" cy="${TOP}" r="5" fill="#1b2024"/><circle cx="${x}" cy="${BOTTOM}" r="5" fill="#1b2024"/>`;

      h += `<line class="w blade" id="blade${i}a" x1="${x}" y1="${CONTACT1[0]}" x2="${x}" y2="${CONTACT1[1]}" style="transform:rotate(24deg);transform-origin:${x}px ${CONTACT1[0]}px"/>`;
      if (i === 0) {
        h += `<path class="w" d="M${x - 40} ${CONTACT1[0] + 25}h18M${x - 40} ${CONTACT1[0] + 15}v20" stroke-dasharray="5 4" stroke-width="2"/>`;
        h += `<text class="tag" x="${x - 92}" y="${CONTACT1[0] + 22}">-S1</text><text class="small" x="${x - 92}" y="${CONTACT1[0] + 40}">${escapeHtml(s.start)}</text>`;
      } else {
        h += `<text class="tag" x="${x - 70}" y="${CONTACT1[0] + 30}">-K${i}</text><text class="small" x="${x + 10}" y="${CONTACT1[0] + 46}">13-14</text>`;
      }

      if (isLamp) {
        h += `<path class="w" d="M${x} ${CONTACT2[0]}V${CONTACT2[1]}"/>`;
      } else {
        h += `<line class="w blade" id="blade${i}b" x1="${x}" y1="${CONTACT2[0]}" x2="${x}" y2="${CONTACT2[1]}" style="transform:rotate(24deg);transform-origin:${x}px ${CONTACT2[0]}px"/>`;
        h += `<text class="tag" x="${x - 70}" y="${CONTACT2[0] + 24}">-B${i + 1}</text><text class="small" x="${x - 70}" y="${CONTACT2[0] + 42}">${escapeHtml(i === 0 ? s.enrolled : s.diploma)}</text>`;
      }

      if (isLamp) {
        h += `<circle class="lamp" id="load${i}" cx="${x}" cy="${(COIL[0] + COIL[1]) / 2}" r="26" stroke="#1b2024" stroke-width="2.6"/>`;
        h += `<path class="w" d="M${x - 18} ${COIL[0] + 7}l36 36M${x + 18} ${COIL[0] + 7}l-36 36"/>`;
        h += `<text class="tag" x="${x + 36}" y="${COIL[0] + 32}">-H1</text><text class="desc" x="${x + 36}" y="${COIL[0] + 52}">${escapeHtml(s.engineer)}</text>`;
      } else {
        h += `<rect class="coil" id="load${i}" x="${x - 22}" y="${COIL[0]}" width="44" height="50"/>`;
        h += `<text class="tag" x="${x - 72}" y="${COIL[0] + 32}">-K${i + 1}</text><text class="small" x="${x - 26}" y="${COIL[1] + 22}">→ /${i + 2}</text>`;
      }

      [[TOP, CONTACT1[0]], [CONTACT1[1], CONTACT2[0]], [CONTACT2[1], COIL[0]], [COIL[1], BOTTOM]].forEach(([y1, y2], k) => {
        h += `<path class="flow" id="flow${i}${k}" d="M${x} ${y1}V${y2}"/>`;
      });
      if (i < LAST) h += `<path class="flow" id="rail${i}" d="M${x} ${TOP}H${COLUMNS[i + 1]}"/>`;
    });

    h += `<rect x="640" y="580" width="352" height="52" fill="#eef1ec" stroke="#1b2024" stroke-width="1.5"/><path class="w" d="M760 580v52M880 580v52" stroke-width="1"/>`;
    h += `<text class="small" x="650" y="600">${escapeHtml(s.drawn)}</text><text class="tag" x="650" y="622" style="font-size:14px">${escapeHtml(CONFIG.name)}</text>`;
    h += `<text class="small" x="770" y="600">${escapeHtml(s.page)}</text><text class="tag" x="770" y="622" style="font-size:14px">=CV/3</text>`;
    h += `<text class="small" x="890" y="600">${escapeHtml(s.rev)}</text><text class="tag" x="890" y="622" style="font-size:14px">A</text>`;
    svg.innerHTML = h;

    $('#path-tags').innerHTML = TAGS.map((tag, i) => `<li data-i="${i}" tabindex="0">${tag}</li>`).join('');
    $$('#path-tags li').forEach(li => {
      const jump = () => { goal = Number(li.dataset.i) + 1; };
      li.addEventListener('click', jump);
      li.addEventListener('keydown', e => { if (e.key === 'Enter') jump(); });
    });
    shownPath = -1;
  }

  function showCard(i) {
    if (i === shownPath) return;
    shownPath = i;
    $$('#path-tags li').forEach((li, k) => {
      li.classList.toggle('on', k === i);
      li.classList.toggle('done', k < i);
    });
    card.classList.add('switching');
    setTimeout(() => {
      const paths = t('work.paths');
      if (i < LAST) {
        const job = t('work.list')[i] || {};
        const hint = t('work.placeholders');
        card.innerHTML = `
          <p class="label">${paths[i]} · ${t('work.relay')} ${TAGS[i]}</p>
          <p class="what">${i === 0 ? t('work.first') : fillIn(t('work.next'), { k: TAGS[i - 1] })}</p>
          <h3>${orPlaceholder(job.title, hint.title)}</h3>
          <span class="years">${job.current && !job.years ? '' : orPlaceholder(job.years, hint.years)}${job.current ? ` <b class="now">${t('work.now')}</b>` : ''}</span>
          <p>${orPlaceholder(job.place, hint.place)}</p>
          <p>${orPlaceholder(job.text, hint.text)}</p>
          ${(job.tags || []).length ? `<ul class="tags">${job.tags.map(tag => `<li>${tag}</li>`).join('')}</ul>` : ''}`;
      } else {
        card.innerHTML = `
          <p class="label">${paths[LAST]} · ${t('work.lamp')} -H1</p>
          <p class="what">${t('work.lampOn')}</p>
          <h3>${t('work.endTitle')}</h3>
          <p>${t('work.endText')}</p>`;
      }
      card.classList.remove('switching');
    }, 180);
  }

  function setOn(id, on) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('on', on);
  }

  function draw() {
    const activePath = Math.max(0, Math.min(LAST, Math.floor(progress - 0.001)));
    for (let i = 0; i <= LAST; i++) {
      const s = clamp(progress - i);
      setOn(`flow${i}0`, s > 0);
      setOn(`blade${i}a`, s > 0.25);
      setOn(`flow${i}1`, s > 0.25);
      setOn(`blade${i}b`, s > 0.5);
      setOn(`flow${i}2`, s > 0.5 || (i === LAST && s > 0.25));
      setOn(`load${i}`, s > 0.75);
      setOn(`flow${i}3`, s > 0.75);
      setOn(`col${i}`, i === activePath);
      if (i < LAST) setOn(`rail${i}`, s > 0.75);
    }
    showCard(activePath);

    const narrow = svg.clientWidth < 520;
    const width = narrow ? 420 : 1000;
    const x = narrow ? clamp(COLUMNS[activePath] - width / 2 + 30, 0, 1000 - width) : 0;
    const ease = reducedMotion ? 1 : 0.12;
    viewBox = [viewBox[0] + (x - viewBox[0]) * ease, 0, viewBox[2] + (width - viewBox[2]) * ease, 640];
    svg.setAttribute('viewBox', viewBox.map(v => v.toFixed(1)).join(' '));
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (active) {
      if (!Site.halted) {
        const speed = reducedMotion ? 100 : 0.55;
        progress += clamp(goal - progress, -speed * dt * 3, speed * dt);
      }
      draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  $('#replay').addEventListener('click', () => {
    progress = 0;
    goal = LAST + 1;
  });

  Site.languageHooks.push(build);

  return {
    enter() {
      active = true;
      progress = 0;
      goal = LAST + 1;
    },
    leave() { active = false; },
  };
})());

Nav.register('skills', (() => {
  const list = $('#channels');
  const detail = $('#channel-detail');
  const projectsEl = $('#projects');
  const lightbox = $('#lightbox');
  document.body.appendChild(lightbox);
  let selected = -1;
  let hovered = -1;
  let openProject = -1;
  let active = false;

  const skills = () => t('skills.list') || [];
  const projects = () => t('skills.projects') || [];
  const address = i => `%I${Math.floor(i / 8)}.${i % 8}`;
  const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

  function projectsWith(i) {
    const name = skills()[i]?.name || '';
    return projects().map((p, k) => k).filter(k => (projects()[k].skills || []).some(s => same(s, name)));
  }

  function skillIndex(name) {
    return skills().findIndex(skill => same(skill.name, name));
  }

  function render() {
    const all = skills();
    $('#di-plate').textContent = `DI ${all.length > 8 ? 16 : 8}×24V`;
    list.innerHTML = all.map((skill, i) => `
      <li data-i="${i}" class="${Site.latchedSkills.has(i) ? 'latched' : ''}" tabindex="0" role="button" aria-pressed="${Site.latchedSkills.has(i)}">
        <i></i>
        <span class="addr">${address(i)}</span>
        <span><b>${orPlaceholder(skill.name)}</b><small>${skill.short || ''}</small></span>
        <canvas class="scope" width="90" height="28" aria-hidden="true"></canvas>
      </li>`).join('');

    $$('li', list).forEach(li => {
      const i = Number(li.dataset.i);
      li.addEventListener('pointerenter', () => { hovered = i; });
      li.addEventListener('pointerleave', () => { if (hovered === i) hovered = -1; });
      li.addEventListener('click', () => toggle(i));
      li.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle(i);
        }
      });
    });
    if (active) $$('li', list).forEach(li => li.classList.add('on'));
    renderDetail();
    renderProjects();
  }

  function toggle(i) {
    if (Site.latchedSkills.has(i) && selected === i) {
      Site.latchedSkills.delete(i);
      selected = [...Site.latchedSkills].pop() ?? -1;
    } else {
      Site.latchedSkills.add(i);
      selected = i;
    }
    $$('li', list).forEach(li => {
      const latched = Site.latchedSkills.has(Number(li.dataset.i));
      li.classList.toggle('latched', latched);
      li.setAttribute('aria-pressed', String(latched));
    });
    openProject = -1;
    renderDetail();
    renderProjects();
  }

  function renderDetail() {
    if (selected < 0) {
      detail.hidden = true;
      return;
    }
    detail.hidden = false;
    const skill = skills()[selected];
    const labels = t('skills.labels');
    const hint = t('skills.placeholders');
    const used = projectsWith(selected);
    detail.innerHTML = `
      <div class="head"><span>${address(selected)}</span><span class="latched">${labels.latched}</span></div>
      <h3>${orPlaceholder(skill.name)}</h3>
      <dl>
        <div><dt>${labels.what}</dt><dd>${orPlaceholder(skill.detail, hint.detail)}</dd></div>
        <div><dt>${labels.since}</dt><dd>${orPlaceholder(skill.since, hint.since)}</dd></div>
        <div><dt>${labels.usedIn}</dt><dd>${used.length
          ? used.map(k => `<button class="skill-chip" data-project="${k}">${projects()[k].title}</button>`).join(' ')
          : labels.none}</dd></div>
      </dl>
      <button class="release">${labels.release}</button>`;
    $('.release', detail).addEventListener('click', () => toggle(selected));
  }

  function cover(project, big) {
    const src = (project.images || [])[0];
    const holder = `<div class="ph"><span>${t('skills.noImage')}</span></div>`;
    if (!src) return holder;
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(project.title || '')}" ${big ? 'class="zoom"' : ''} loading="lazy"
      onerror="this.outerHTML='${holder.replace(/"/g, '&quot;')}'">`;
  }

  function renderProjects() {
    $('.skills-grid').classList.toggle('project-open', openProject >= 0);
    if (openProject >= 0) return renderProject(openProject);

    const matches = selected >= 0 ? projectsWith(selected) : null;
    const head = matches
      ? `${fillIn(t('skills.filtered'), { s: `<b>${skills()[selected].name}</b>` })} · <button class="link-button" id="show-all">${t('skills.showAll')}</button>`
      : t('skills.projectsHint');
    projectsEl.innerHTML = `
      <div class="projects-head"><h3>${t('skills.projectsTitle')} <span>${projects().length}</span></h3><p>${head}</p></div>
      <div class="project-grid">
        ${projects().map((p, k) => `
          <button class="project-card${matches && !matches.includes(k) ? ' dim' : ''}${matches && matches.includes(k) ? ' match' : ''}" data-project="${k}">
            <div class="cover">${cover(p)}</div>
            <span class="origin ${p.origin === 'work' ? 'work' : ''}">${t('skills.origin.' + p.origin) || ''}${p.year ? ' · ' + p.year : ''}</span>
            <b>${p.title || ''}</b>
            <small>${p.short || ''}</small>
          </button>`).join('')}
      </div>`;
    $('#show-all')?.addEventListener('click', () => {
      Site.latchedSkills.clear();
      selected = -1;
      render();
    });
  }

  function renderProject(k) {
    const p = projects()[k];
    const images = p.images || [];
    const meta = [t('skills.origin.' + p.origin), p.year, p.tool].filter(Boolean).join(' · ');
    projectsEl.innerHTML = `
      <div class="project-view">
        <button class="link-button" id="project-back">${t('skills.back')}</button>
        <div class="project-body">
          <div class="gallery">
            <div class="main">${cover(p, true)}</div>
            ${images.length > 1 ? `<div class="thumbs">${images.map((src, n) => `<img src="${escapeHtml(src)}" data-n="${n}" class="${n ? '' : 'on'}" alt="">`).join('')}</div>` : ''}
          </div>
          <div class="project-text">
            <span class="origin ${p.origin === 'work' ? 'work' : ''}">${meta}</span>
            <h3>${p.title || ''}</h3>
            ${[].concat(p.text || []).map(par => `<p>${par}</p>`).join('')}
            <h4>${t('skills.skillsUsed')}</h4>
            <div class="chips">${(p.skills || []).map(name => {
              const i = skillIndex(name);
              return `<button class="skill-chip${Site.latchedSkills.has(i) ? ' on' : ''}" data-skill="${i}">${name}</button>`;
            }).join('')}</div>
          </div>
        </div>
      </div>`;

    $('#project-back').addEventListener('click', () => { openProject = -1; renderProjects(); });
    $$('.thumbs img', projectsEl).forEach(img => img.addEventListener('click', () => {
      $('.main img', projectsEl).src = img.src;
      $$('.thumbs img', projectsEl).forEach(other => other.classList.toggle('on', other === img));
    }));
  }

  $('.sec[data-sec="skills"]').addEventListener('click', e => {
    const opener = e.target.closest('[data-project]');
    if (opener) {
      openProject = Number(opener.dataset.project);
      renderProjects();
      return;
    }
    const chip = e.target.closest('[data-skill]');
    if (chip && Number(chip.dataset.skill) >= 0) {
      const keep = openProject;
      toggle(Number(chip.dataset.skill));
      openProject = keep;
      renderProjects();
      return;
    }
    const zoom = e.target.closest('img.zoom');
    if (zoom) {
      $('img', lightbox).src = zoom.src;
      lightbox.hidden = false;
    }
  });
  lightbox.addEventListener('click', () => { lightbox.hidden = true; });

  const phase = Array.from({ length: 32 }, () => Math.random() * 10);
  function drawScopes(now) {
    if (active && !Site.halted) {
      $$('.scope', list).forEach((canvas, i) => {
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const isHovered = hovered === i;
        const isLatched = Site.latchedSkills.has(i);

        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,.08)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 12) {
          ctx.beginPath();
          ctx.moveTo(x + 0.5, 0);
          ctx.lineTo(x + 0.5, h);
          ctx.stroke();
        }

        ctx.strokeStyle = isLatched ? '#56b4ff' : '#3be37f';
        ctx.lineWidth = isHovered || isLatched ? 2 : 1.4;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = isHovered || isLatched ? 6 : 0;
        ctx.beginPath();
        for (let x = 0; x <= w; x++) {
          const time = (now / 1000) * (isHovered ? 4 : 1) + x / 18 + phase[i % phase.length];
          const noise = (Math.random() - 0.5) * 0.03;
          let level;
          if (isLatched) level = 0.25 + Math.sin(time * 7) * 0.03;
          else if (isHovered) level = Math.floor(time) % 2 ? 0.22 : 0.78;
          else level = 0.8 + Math.sin(time * 3) * 0.02;
          const y = (level + noise) * h;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
    }
    requestAnimationFrame(drawScopes);
  }
  requestAnimationFrame(drawScopes);

  Site.languageHooks.push(render);

  return {
    enter() {
      active = true;
      const rows = $$('li', list);
      rows.forEach(li => li.classList.remove('on'));
      rows.forEach((li, i) => setTimeout(() => li.classList.add('on'), reducedMotion ? 0 : 200 + i * 90));
    },
    leave() {
      active = false;
      lightbox.hidden = true;
    },
  };
})());

Nav.register('hobbies', (() => {
  const CONTROLS = ['rotary', 'key', 'mushroom', 'toggle'];
  const HINTS = {
    en: { rotary: 'turn the selector', key: 'turn the key', mushroom: 'push the button', toggle: 'flip the switch' },
    ro: { rotary: 'rotește selectorul', key: 'rotește cheia', mushroom: 'apasă butonul', toggle: 'comută maneta' },
  };
  const switchedOn = new Set();

  function control(type) {
    if (type === 'toggle') return `<span class="marks top">ON</span><button class="ctl toggle"><i></i></button><span class="marks">OFF</span>`;
    if (type === 'mushroom') return `<button class="ctl mushroom"><i></i></button><span class="marks">PUSH</span>`;
    return `<button class="ctl ${type}"><i></i></button><span class="marks positions"><span>0</span><span>I</span></span>`;
  }

  function render() {
    const hint = t('hobbies.placeholders');
    const hints = HINTS[Site.lang] || HINTS.en;
    $('#aux-panel').innerHTML = t('hobbies.list').map((hobby, i) => {
      const type = CONTROLS[i % CONTROLS.length];
      return `
        <div class="switch ${switchedOn.has(i) ? 'on' : ''}" data-i="${i}">
          <span class="lamp"></span>
          <div class="ctl-wrap ${type}">${control(type)}</div>
          <span class="plate-tag">AUX-${i + 1}</span>
          <div class="hobby-card">
            <span class="off">AUX-${i + 1} · OFF<small>${hints[type]}</small></span>
            <div class="screen"><b>${orPlaceholder(hobby.name, hint.name)}</b><p>${orPlaceholder(hobby.text, hint.text)}</p></div>
          </div>
        </div>`;
    }).join('');

    $$('#aux-panel .switch').forEach(sw => {
      const i = Number(sw.dataset.i);
      const button = $('.ctl', sw);
      button.setAttribute('aria-pressed', String(switchedOn.has(i)));
      button.setAttribute('aria-label', `AUX-${i + 1}`);
      button.addEventListener('click', () => {
        const on = !switchedOn.has(i);
        if (on) switchedOn.add(i);
        else switchedOn.delete(i);
        sw.classList.toggle('on', on);
        button.setAttribute('aria-pressed', String(on));
      });
    });
  }
  Site.languageHooks.push(render);

  return {};
})());

Nav.register('contact', (() => {
  const CODE = [2, 4, 3, 1];
  const TEXTS = {
    en: {
      riddleTitle: 'Interlock',
      riddle: 'START is locked. Turn the four switches on in the right order: start with a pair, double it, take one away, and finish where every count begins.',
      seq: 'SEQ', ready: 'READY · PRESS START', wrong: 'WRONG ORDER · PRESS RESET',
      locked: 'INTERLOCK · START BLOCKED', run: 'RUN · CONTACT SHOWN', reset: 'reset',
    },
    ro: {
      riddleTitle: 'Interblocare',
      riddle: 'START e blocat. Pornește cele patru comutatoare în ordinea corectă: începe cu o pereche, dublează, scade unu și termină acolo unde începe orice numărătoare.',
      seq: 'SEC', ready: 'GATA · APASĂ START', wrong: 'ORDINE GREȘITĂ · APASĂ RESET',
      locked: 'INTERBLOCARE · START BLOCAT', run: 'RUN · CONTACT AFIȘAT', reset: 'reset',
    },
  };
  const tx = key => (TEXTS[Site.lang] || TEXTS.en)[key];

  let entered = [];
  let revealed = false;
  let message = '';
  let messageTimer = null;

  const wrong = () => entered.some((n, i) => n !== CODE[i]);
  const solved = () => entered.length === CODE.length && !wrong();

  function renderSwitches() {
    $('#cs-switches').innerHTML = [1, 2, 3, 4].map(n => {
      const on = entered.includes(n);
      return `
        <div class="cs-switch ${on ? 'on' : ''} ${on && wrong() ? 'fault' : ''}">
          <span class="cs-lamp"></span>
          <button data-n="${n}" aria-pressed="${on}" aria-label="Switch ${n}"><i></i></button>
          <span class="cs-num">${n}</span>
        </div>`;
    }).join('');
  }

  function renderDisplay() {
    const display = $('#cs-display');
    let text;
    let kind = '';
    if (message) { text = message; kind = 'warn'; }
    else if (revealed && solved()) { text = tx('run'); kind = 'ok'; }
    else if (wrong()) { text = tx('wrong'); kind = 'warn'; }
    else if (solved()) { text = tx('ready'); kind = 'ok'; }
    else text = `${tx('seq')}  ${CODE.map((_, i) => entered[i] ?? '_').join(' ')}`;
    display.textContent = text;
    display.className = `cs-display ${kind}`;
  }

  function flash(text) {
    message = text;
    renderDisplay();
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => { message = ''; renderDisplay(); }, 1800);
  }

  function render() {
    $('#riddle').innerHTML = `<b>${tx('riddleTitle')}</b>${tx('riddle')}`;
    $('#reset-caption').textContent = tx('reset');
    renderSwitches();
    renderDisplay();
    show();
  }

  function show() {
    $('#reveal').classList.toggle('on', revealed);
    if (!revealed) {
      $('#contact-email').textContent = '●●●●●●●●●●●●';
      $('#contact-linkedin').textContent = '●●●●●●●●●';
      return;
    }

    const emails = String(CONFIG.email || '').split(',').map(e => e.trim()).filter(Boolean);
    $('#contact-email').innerHTML = emails.length
      ? emails.map(e => `<a href="mailto:${escapeHtml(e)}">${escapeHtml(e)}</a>`).join('<br>')
      : orPlaceholder('', `${t('contact.emailMissing')} · ${t('fill')}`);

    const profile = String(CONFIG.linkedin || '').replace(/^https?:\/\//, '');
    const linkText = CONFIG.linkedinText || profile;
    $('#contact-linkedin').innerHTML = profile
      ? `<a href="https://${escapeHtml(profile)}" target="_blank" rel="noopener">${escapeHtml(linkText)}</a>`
      : orPlaceholder('', `${t('contact.linkedinMissing')} · ${t('fill')}`);
  }

  $('#cs-switches').addEventListener('click', e => {
    const button = e.target.closest('[data-n]');
    if (!button || Site.halted) return;
    const n = Number(button.dataset.n);
    if (entered.includes(n) || wrong()) return;
    entered.push(n);
    message = '';
    renderSwitches();
    renderDisplay();
  });

  $('#btn-start').addEventListener('click', () => {
    if (!solved()) {
      flash(tx('locked'));
      $('#btn-start').classList.remove('denied');
      void $('#btn-start').offsetWidth;
      $('#btn-start').classList.add('denied');
      return;
    }
    revealed = true;
    renderDisplay();
    show();
  });

  $('#btn-reset').addEventListener('click', () => {
    entered = [];
    message = '';
    renderSwitches();
    renderDisplay();
  });

  Site.languageHooks.push(render);

  return {};
})());
