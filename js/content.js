const TEXT = {
  en: {
    fill: 'to fill in',
    langButton: 'RO',
    langLabel: 'Schimbă în română',

    nav: {
      overview: 'Rack overview',
      slot: 'Slot',
      back: '← Back to the rack',
      prev: 'Previous module',
      next: 'Next module',
      sayHi: 'Say hi',
    },

    boot: {
      title: 'CPU · startup',
      skip: 'Skip ↵',
      steps: [
        ['Power supply 24 V DC', 'OK'],
        ['CPU self-test', 'OK'],
        ['Loading blocks OB1 · FB10 · DB1', 'OK'],
        ['PROFINET devices found', '4'],
        ['Wet well level sensor', '4–20 mA'],
        ['Pumps P1 / P2', 'READY'],
        ['Mode STOP → STARTUP → RUN', 'RUN'],
      ],
    },

    intro: {
      role: 'Automation engineer <span>×</span> PLC &amp; electrical design <span>×</span> 3D Modeling',
      hello: '<em>Hello</em> — welcome to my control cabinet.',
      name1: 'Alex',
      name2: 'Automation',
      lead: 'From writing the logic that keeps water and sewage moving every day to drawing every wire behind the panel, I build the systems people rely on without ever thinking about them.',
      now: 'Now: Automation Engineer for Apa Canal Sibiu S.A.',
      explore: '▶ Open the rack',
      hint: 'Scroll or click the rack to open it ↓',
    },

    explore: {
      hint: 'Every module is a part of my story. Click one to open it.',
      back: '↑ Scroll up to close the rack',
    },

    modules: {
      about:   { tag: 'Power supply',    title: 'About me' },
      studies: { tag: 'Digital inputs',  title: 'Studies' },
      skills:  { tag: 'Digital inputs',  title: 'Skills' },
      hobbies: { tag: 'Digital outputs', title: 'Hobbies' },
      station: { tag: 'Analog inputs',   title: 'Pumping station & SCADA', short: 'Station' },
      contact: { tag: 'Digital outputs', title: 'Contact' },
    },

    about: {
      title: 'Who I am',
      text: 'Most people open a tap and never think twice. I see the <em>pumps</em> moving the water, the <em>code</em> running them, and the <em>schematics</em> behind every wire. Through the modules below, you can follow the journey that brought me here as an <em>automation engineer</em>.',
      badges: [
        ['PLC', 'Siemens · TIA Portal'],
        ['E-CAD', 'Electrical drawings'],
        ['CAD', '3D Modeling'],
      ],
      powerNote: 'This is the power supply — everything else in the rack runs on it. A good place to start.',
    },

    station: {
      hmiTitle: 'PS-01 · Pumping station',
      level: 'Level', inflow: 'Inflow', pumped: 'Pumped', p1Starts: 'P1 starts', p2Starts: 'P2 starts',
      p1: 'P1 pump', p2: 'P2 pump', lshh: 'LSHH high level', duty: 'duty', standby: 'standby',
      stateAuto: 'AUTO', stateRain: 'RAIN · AUTO', stateHigh: 'HIGH LEVEL', stateOff: 'PUMPS OFF',
    },

    scada: {
      title: 'SCADA · Water network overview',
      online: '5 / 5 sites online',
      alarms: 'Active alarms: {n}',
      sites: 'Sites', sitesSub: 'telemetry · polled every 1 s',
      columns: ['Site', 'Value', 'Pumps', 'Comms', 'State'],
      events: 'Alarms &amp; events', ack: 'Ack all',
      trend: 'Trend · PS-01 wet well', trendSub: 'last 2 minutes',
      legend: ['Level %', 'Inflow l/s', 'HH 92 %', 'Stop 20 %'],
      past: '−2 min', now: 'now',
      states: { pumping: 'PUMPING', standby: 'STANDBY', running: 'RUNNING', normal: 'NORMAL', high: 'HIGH' },
      ev: {
        connected: 'SCADA · connected to 5 sites',
        pumpStart: '{s} · P{n} started',
        pumpStop: '{s} · P{n} stopped',
        allStop: '{s} · pumps stopped',
        high: 'PS-01 · LSHH high level ALARM',
        highClear: 'PS-01 · high level cleared',
        rain: 'PS-01 · inflow surge (rain)',
        auto: 'PS-01 · switched to AUTO',
        off: 'PS-01 · pumps switched OFF by operator',
      },
      note: 'PS-02, PS-03, the treatment plant and the reservoir are sample sites with simulated values.',
    },

    hobbies: {
      title: 'Auxiliary panel.',
      text: 'What runs when the plant is quiet. Turn a switch to see what’s behind it.',
      placeholders: { name: 'Hobby', text: 'a few words about it' },
      list: [
        { name: 'Gaming', text: 'My escape from reality' },
        { name: 'Programming ', text: 'I like it a lot because you can create something from scratch and bring it to life like this website.' },
        { name: 'Scuba Diving / Airsoft', text: 'Fun activities that I enjoy a lot when I can.' },
        { name: 'Racing', text: 'I enjoy watching F1.' },
      ],
    },

    contact: {
      title: 'Press start<br>to say hi.',
      email: 'Email', linkedin: 'LinkedIn', based: 'Based in', where: 'Romania',
      start: 'START', startCaption: 'S1 · show contact',
      estop: 'E-STOP', estopCaption: 'S0 · don’t press',
      emailMissing: 'email', linkedinMissing: 'LinkedIn',
    },

    footer: { drawn: 'Drawn by', date: 'Date', rev: 'Revision', sheet: 'Sheet' },

    alarm: {
      title: 'E-STOP ACTIVE',
      text: 'All motion on this page is halted. Check the machine is safe, then acknowledge.',
      button: 'Acknowledge &amp; reset',
    },
  },

  ro: {
    fill: 'de completat',
    langButton: 'EN',
    langLabel: 'Switch to English',

    nav: {
      overview: 'Vedere rack',
      slot: 'Slot',
      back: '← Înapoi la rack',
      prev: 'Modulul anterior',
      next: 'Modulul următor',
      sayHi: 'Salut',
    },

    boot: {
      title: 'CPU · pornire',
      skip: 'Sari ↵',
      steps: [
        ['Sursă de alimentare 24 V DC', 'OK'],
        ['Autotest CPU', 'OK'],
        ['Încărcare blocuri OB1 · FB10 · DB1', 'OK'],
        ['Dispozitive PROFINET găsite', '4'],
        ['Senzor nivel bazin', '4–20 mA'],
        ['Pompe P1 / P2', 'GATA'],
        ['Mod STOP → STARTUP → RUN', 'RUN'],
      ],
    },

    intro: {
      role: 'Inginer automatist <span>×</span> apă &amp; canalizare <span>×</span> PLC &amp; proiectare electrică',
      hello: '<em>Salut</em> — bine ai venit în tabloul meu electric.',
      name1: 'Alexandru',
      name2: 'Automatist',
      lead: 'Scriu logica ce ține apa și canalizarea în mișcare — și desenez fiecare fir din spatele ei.',
      now: 'Acum: PLC-uri și scheme electrice pentru industria de apă &amp; canalizare',
      explore: '▶ Deschide rack-ul',
      hint: 'Derulează sau apasă pe rack ca să-l deschizi ↓',
    },

    explore: {
      hint: 'Fiecare modul e o parte din povestea mea. Apasă pe unul ca să-l deschizi.',
      back: '↑ Derulează în sus ca să închizi rack-ul',
    },

    modules: {
      about:   { tag: 'Sursă',             title: 'Despre mine' },
      studies: { tag: 'Intrări digitale',  title: 'Studii' },
      skills:  { tag: 'Intrări digitale',  title: 'Competențe' },
      hobbies: { tag: 'Ieșiri digitale',   title: 'Hobby-uri' },
      station: { tag: 'Intrări analogice', title: 'Stație de pompare & SCADA', short: 'Stație' },
      contact: { tag: 'Ieșiri digitale',   title: 'Contact' },
    },

    about: {
      title: 'Cine sunt',
      text: 'Cei mai mulți deschid robinetul fără să se gândească. Eu văd <em>pompele</em> care mișcă apa, <em>programul</em> care le comandă și <em>schema</em> din spatele fiecărui fir.',
      badges: [
        ['PLC', 'Siemens · TIA Portal'],
        ['E-CAD', 'Scheme electrice'],
        ['H₂O', 'Apă &amp; canalizare'],
      ],
      powerNote: 'Aceasta e sursa de alimentare — tot restul rack-ului funcționează din ea. Un loc bun de început.',
    },

    station: {
      hmiTitle: 'PS-01 · Stație de pompare',
      level: 'Nivel', inflow: 'Debit intrare', pumped: 'Pompat', p1Starts: 'Porniri P1', p2Starts: 'Porniri P2',
      p1: 'Pompa P1', p2: 'Pompa P2', lshh: 'LSHH nivel maxim', duty: 'activă', standby: 'rezervă',
      stateAuto: 'AUTO', stateRain: 'PLOAIE · AUTO', stateHigh: 'NIVEL MAXIM', stateOff: 'POMPE OPRITE',
    },

    scada: {
      title: 'SCADA · Privire de ansamblu rețea apă',
      online: '5 / 5 stații online',
      alarms: 'Alarme active: {n}',
      sites: 'Stații', sitesSub: 'telemetrie · interogare la 1 s',
      columns: ['Stație', 'Valoare', 'Pompe', 'Comunicație', 'Stare'],
      events: 'Alarme &amp; evenimente', ack: 'Confirmă tot',
      trend: 'Grafic · bazin PS-01', trendSub: 'ultimele 2 minute',
      legend: ['Nivel %', 'Debit intrare l/s', 'HH 92 %', 'Stop 20 %'],
      past: '−2 min', now: 'acum',
      states: { pumping: 'POMPEAZĂ', standby: 'AȘTEPTARE', running: 'FUNCȚIONEAZĂ', normal: 'NORMAL', high: 'MAXIM' },
      ev: {
        connected: 'SCADA · conectat la 5 stații',
        pumpStart: '{s} · P{n} pornită',
        pumpStop: '{s} · P{n} oprită',
        allStop: '{s} · pompe oprite',
        high: 'PS-01 · ALARMĂ nivel maxim LSHH',
        highClear: 'PS-01 · nivel maxim revenit',
        rain: 'PS-01 · creștere debit (ploaie)',
        auto: 'PS-01 · trecut pe AUTO',
        off: 'PS-01 · pompe oprite de operator',
      },
      note: 'PS-02, PS-03, stația de tratare și rezervorul sunt stații de exemplu, cu valori simulate.',
    },

    hobbies: {
      title: 'Panou auxiliar.',
      text: 'Ce rulează când stația e liniștită. Rotește un comutator ca să vezi ce e în spate.',
      placeholders: { name: 'Hobby', text: 'câteva cuvinte despre el' },
      list: [
        { name: '', text: '' },
        { name: '', text: '' },
        { name: '', text: '' },
        { name: '', text: '' },
      ],
    },

    contact: {
      title: 'Apasă start<br>și scrie-mi.',
      email: 'Email', linkedin: 'LinkedIn', based: 'Locație', where: 'România',
      start: 'START', startCaption: 'S1 · arată contactul',
      estop: 'STOP', estopCaption: 'S0 · nu apăsa',
      emailMissing: 'email', linkedinMissing: 'LinkedIn',
    },

    footer: { drawn: 'Desenat de', date: 'Data', rev: 'Revizie', sheet: 'Pagina' },

    alarm: {
      title: 'OPRIRE DE URGENȚĂ',
      text: 'Toată mișcarea de pe pagină e oprită. Verifică dacă mașina e în siguranță, apoi confirmă.',
      button: 'Confirmă &amp; resetează',
    },
  },
};

const CONFIG = {
  name: 'Alexandru',
  initial: 'A',
  email: 'ruga.darius@yahoo.com , ruga.darius@gmail.com',
  linkedin: 'https://www.linkedin.com/in/alexandru-darius-ruga-021917317/',
  linkedinText: 'Ruga Alexandru LinkedIn',
  defaultLang: 'en',
  showLanguageButton: false,
};
