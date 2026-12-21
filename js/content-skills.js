TEXT.en.modules.skills = { tag: 'Digital inputs', title: 'Skills & projects', short: 'Skills' };

TEXT.en.skills = {
  title: 'Skills &amp; projects',
  how: '<b>Hover</b> a channel to probe its signal. <b>Click</b> it to latch it on: its LED lights on the module and the projects that used it light up too.',
  plate: 'Slot 4',
  plateText: 'Every channel is something I am good at.',
  labels: {
    what: 'What I do with it', since: 'Since', latched: 'LATCHED', release: 'Release',
    usedIn: 'Used in', none: 'No project listed with this one yet.',
  },
  placeholders: { detail: 'a few words', since: 'year' },

  list: [
    { name: 'Siemens S7 PLCs',          short: 'The controllers I program',        detail: 'Experienced in programming, configuring, and troubleshooting Siemens S7 series PLCs (such as S7-1200 and S7-1500) to drive reliable, real-time industrial automation and process control.', since: '2023' },
    { name: 'TIA Portal',               short: 'Programming, config, diagnostics', detail: 'Proficient in using Siemens Totally Integrated Automation (TIA) Portal as a unified engineering framework—handling hardware configuration, network setup (PROFINET/PROFIBUS), PLC logic, HMI design, and live diagnostics.', since: '2023' },
    { name: 'Electrical drawings',      short: 'Schematics for every project',     detail: 'Skilled in reading, interpreting, and designing electrical schematics, wiring diagrams, and control panel layouts to support seamless system installation, commissioning, and fault-finding.', since: '2022' },
    { name: 'LAD · FBD · SCL',          short: 'PLC languages',                    detail: 'Fluent in multiple IEC 61131-3 programming languages, choosing the right tool for the job: LAD (Ladder Logic) for intuitive relay-style control, FBD (Function Block Diagram) for modular signal flow, and SCL (Structured Control Language) for complex algorithms and data handling.', since: '2023' },
    { name: 'SCADA & telemetry',        short: 'Remote sites and alarms',          detail: 'Capable of developing and integrating SCADA systems and remote telemetry setups for real-time monitoring, data logging, alarm management, and remote control of distributed industrial assets.', since: '2025' },
    { name: 'CATIA V5',                 short: '3D modelling and assemblies',      detail: 'Background in 3D CAD modeling, part design, and dimensional verification using CATIA V5—originally honed during precision metrology work at Swoboda Technologies for 2D/3D measurement and inspection workflows.', since: '2023' },
    { name: 'Mechanical design',        short: 'Parts, mechanisms, drawings',      detail: 'Strong foundation in mechanical engineering principles, 3D modeling, and tolerances—bridging the gap between physical hardware design, precision measurement, and automated control systems.', since: '2023' },
    { name: 'Programming',              short: 'Code, logic, and problem-solving', detail: 'Enthusiastic about coding and constantly working to level up my skills, mainly using Python. I am not a master yet, but I genuinely enjoy solving problems through code and learning something new with every project.', since: '2024' },
    { name: 'Embedded C',               short: 'Microcontrollers, sensors',        detail: 'Intermediate-beginner experience with Embedded C from building my automated pet feeder thesis project. Comfortable reading, tweaking, and writing basic microcontroller logic, while continuing to sharpen my skills.', since: '2023' },
  ],

  projectsTitle: 'Projects',
  projectsHint: 'Click a project to open it.',
  filtered: 'Projects with {s}',
  showAll: 'Show all',
  origin: { college: 'College project', work: 'Work project' },
  back: '← All projects',
  skillsUsed: 'Skills used',
  noImage: 'photo coming soon',

  projects: [
    {
      title: 'Valve station: 2 motorised valves',
      origin: 'work', year: '2026', tool: 'TIA Portal · S7-1200 · E-CAD',
      short: 'Electrical design, PLC program and SCADA link for two motorised valves controlled by level.',
      text: [
        'A control cabinet for two motorised valves: one on the storm-water line (EV1) and one on the domestic sewage line (EV2). In automatic mode, each valve opens and closes based on its own level sensor, with adjustable setpoints and intermediate positions.',
        'Besides automatic, the valves can be operated manually on site, using the Local/Remote selector and the open/close buttons on the cabinet, or remotely from SCADA. Each valve has its own motor protection, reversing contactors for open and close, end-of-travel and torque limit switches, and thermal and fault alarms. A phase monitoring relay protects the whole cabinet.',
        'The brain is a Siemens S7-1200 (CPU 1214C) with an analog input module for the level sensors, connected over a 4G router to SCADA. There, a dedicated page shows every level, every valve position and every alarm in real time.',
        'The drawings shown here are only a few pages from the full project. It was one of the simpler projects I have worked on, but a complete one: from the first schematic to the program and the SCADA page.',
      ],
      images: ['images/projects/Station with solenoid valves/Poza 1.png', 'images/projects/Station with solenoid valves/Poza 2.png', 'images/projects/Station with solenoid valves/Poza 3.png', 'images/projects/Station with solenoid valves/Poza 4.png'],
      skills: ['Electrical drawings', 'Siemens S7 PLCs', 'TIA Portal', 'LAD · FBD · SCL', 'SCADA & telemetry'],
    },
    {
      title: 'RoMap Station Manager',
      origin: 'work', year: '2026', tool: 'Python',
      short: 'Multi-user Windows offline map of Romania on a shared NAS for station pins, maintenance, linked files, and Excel/PDF inventories.',
      text: [
        'This is an offline Windows desktop application built around a detailed map of Romania, complete with street names, zoom, a 3D view with buildings and relief, dark and light themes, and English or Romanian language modes. It runs straight from a shared NAS network drive, so the whole team uses the same tool with no server setup and no internet required.',
        'Each location—such as a pumping station—is saved as a pin containing a title, coordinates, description, and linked drawings or documents, organized inside a searchable, filterable category tree with drag and drop and optional clustering.',
        'Pins also track spring and autumn preventive maintenance by color status (done, due, or late), backed by an exportable Excel overview. Users can fill out inventory forms and export Excel and PDF sheets (via Excel, WPS Office, or LibreOffice) stamped with a QR code to the site; files save directly to the chosen NAS folder and appear automatically under the pin.',
        'Access uses role-based login for viewers, editors, and an admin who handles accounts, settings, backups, and map updates, while all data sits in an encrypted multi-user database that syncs changes across screens within seconds.'
      ],
      images: ['images/projects/RoMap Station Manager/Poza 1.png', 'images/projects/RoMap Station Manager/Poza 2.png', 'images/projects/RoMap Station Manager/Poza 3.png', 'images/projects/RoMap Station Manager/Poza 4.png'],
      skills: ['Programming'],
    },
    {
      title: 'Food distribution System for pets',
      origin: 'college', year: '2024', tool: 'CATIA V5',
      short: 'A little automation helper designed for hungry pets.',
      text: [
        'The idea for this project was inspired by my dog—I wanted to build something practical to help take care of him even when I’m not around.',
        'designed the entire structure in CATIA and brought it to life using an Arduino Uno to drive the motor for the dispensing slider. To make it smart and easy to use, I integrated an ultrasonic sensor to detect when my dog approaches, along with a potentiometer dial to adjust the detection range, which is displayed live on the LCD screen.',
      ],
      images: ['images/projects/Food distribuiton system for pets/Poza 1.png', 'images/projects/Food distribuiton system for pets/Poza 2.png', 'images/projects/Food distribuiton system for pets/Poza 3.png', 'images/projects/Food distribuiton system for pets/Poza 4.png'],
      skills: ['CATIA V5', 'Mechanical design', 'Electrical drawings', 'Embedded C'],
    },
    {
      title: 'V12 engine',
      origin: 'college', year: '2023', tool: 'CATIA V5',
      short: 'My 3D design and stress-optimization simulation of a complete twelve-cylinder V12 engine assembly.',
      text: [
        'This is one of my favorite projects I have worked on, and it took me a whole semester to put together. I designed a complete 3D model of a V12 engine with two angled rows of six cylinders arranged in a classic V shape. The assembly has a lot of components working together, so I am focusing on the main sections here rather than every little detail.',
        'On the outside, I modeled the manifolds, covers, and lower housing that protect and connect the internal hardware. Inside, twelve pistons connected by rods turn a central crankshaft, while the cylinder heads hold the rows of valves that manage airflow for each cylinder.',
        'Beyond the 3D design itself, I also ran a computer simulation. This structural analysis tests how the engine holds up under pressure and helps me optimize the design for better strength and performance.',
      ],
      images: ['images/projects/V12 Engine/Poza 1.png', 'images/projects/V12 Engine/Poza 2.png', 'images/projects/V12 Engine/Poza 3.png', 'images/projects/V12 Engine/Sim.gif', 'images/projects/V12 Engine/opt.gif',],
      skills: ['CATIA V5', 'Mechanical design'],
    },
    {
      title: 'Leg exoskeleton',
      origin: 'college', year: '2025', tool: 'CATIA V5',
      short: 'My pneumatic leg exoskeleton for medical recovery, controlled by muscle-sensing bands and a custom PCB.',
      text: [
        'TI designed a leg exoskeleton for medical recovery that uses a pneumatic piston to make extending and retracting the leg much easier. The assembly has a lot of components working together, so I am focusing on the main parts here rather than every little detail.',
        'On the frame, I included straps, a foot support, and routing lines that guide the airflow along the leg. The black bands measure your muscle movements to either increase the power from the piston or release it when needed.',
        'Everything is managed by a custom PCB I built, though I will not dive into more details about the electronics here.',
      ],
      images: ['images/projects/Leg exoskeleton/Poza 3.png','images/projects/Leg exoskeleton/Poza 1.png','images/projects/Leg exoskeleton/Poza 2.png','images/projects/Leg exoskeleton/Poza 4.png'],
      skills: ['CATIA V5', 'Mechanical design', 'Embedded C', 'Electrical drawings'],
    },
    {
      title: 'Autonomous 2D Mapping and Obstacle-Avoidance Rover',
      origin: 'college', year: '2025', tool: 'CATIA V5 ',
      short: 'Autonomous mini-rover that maps 2D environments in real time while dynamically evading obstacles.',
      text: [
        'This 3D model shows a compact, sporty mini-rover complete with a rear spoiler and a clear, curved cover. It rolls on four special wheels powered by four electric motors, allowing it to move smoothly in any direction.',
        'Inside the body, a battery powers the rover while two small circuit boards work together as the brain and muscle—an Arduino Uno to make decisions and a motor controller board to direct the wheels.',
        'To see where it is going and avoid bumping into things, the rover uses three ultrasonic distance sensors: one mounted at the front to look ahead, and two on the sides to watch out for nearby obstacles.'
      ],
      images: ['images/projects/Autonomous 2D Mapping and Obstacle-Avoidance Rover/Poza 1.png'],
      skills: ['CATIA V5', 'Mechanical design', 'Embedded C']
    },
  ],
};

TEXT.ro.modules.skills = { tag: 'Intrări digitale', title: 'Competențe & proiecte', short: 'Competențe' };

TEXT.ro.skills = {
  title: 'Competențe &amp; proiecte',
  how: '<b>Treci cu mouse-ul</b> peste un canal ca să-i vezi semnalul. <b>Click</b> ca să-l blochezi pornit: LED-ul lui se aprinde pe modul și se aprind și proiectele în care l-am folosit.',
  plate: 'Slot 4',
  plateText: 'Fiecare canal e ceva ce aduc într-un proiect.',
  labels: {
    what: 'Ce fac cu asta', since: 'Din', latched: 'BLOCAT', release: 'Eliberează',
    usedIn: 'Folosit în', none: 'Încă niciun proiect listat cu asta.',
  },
  placeholders: { detail: 'câteva cuvinte', since: 'anul' },

  list: [
    { name: 'PLC-uri Siemens S7',       short: 'Controllerele pe care le programez', detail: '', since: '' },
    { name: 'TIA Portal',               short: 'Programare, configurare, diagnoză',  detail: '', since: '' },
    { name: 'Scheme electrice',         short: 'Scheme pentru fiecare proiect',      detail: '', since: '' },
    { name: 'LAD · FBD · SCL',          short: 'Limbaje PLC',                        detail: '', since: '' },
    { name: 'Comanda pompelor',         short: 'Activ / rezervă, alternare',         detail: '', since: '' },
    { name: 'Nivel & debit',            short: 'Radar, ultrasonic, debitmetre',      detail: '', since: '' },
    { name: 'SCADA & telemetrie',       short: 'Stații la distanță și alarme',       detail: '', since: '' },
    { name: 'Puneri în funcțiune',      short: 'Pornire pe șantier',                 detail: '', since: '' },
    { name: 'CATIA V5',                 short: 'Modelare 3D și ansambluri',          detail: '', since: '' },
    { name: 'Proiectare mecanică',      short: 'Piese, mecanisme, desene',           detail: '', since: '' },
  ],

  projectsTitle: 'Proiecte',
  projectsHint: 'Click pe un proiect ca să-l deschizi.',
  filtered: 'Proiecte cu {s}',
  showAll: 'Arată tot',
  origin: { college: 'Proiect din facultate', work: 'Proiect de la muncă' },
  back: '← Toate proiectele',
  skillsUsed: 'Competențe folosite',
  noImage: 'poza vine curând',

  projects: [
    {
      title: 'Motor V12',
      origin: 'college', year: '', tool: 'CATIA V5',
      short: 'Un motor V12 complet, modelat 3D.',
      text: [
        'Pentru ce a fost proiectul și ce a trebuit modelat: blocul, arborele cotit, pistoanele, chiulasele…',
        'Cum l-ai construit în CATIA: piese, ansamblu, constrângeri, poate animația pieselor în mișcare.',
        'Ce a fost cel mai greu și ce ai învățat.',
      ],
      images: [],
      skills: ['CATIA V5', 'Proiectare mecanică'],
    },
    {
      title: 'Stație cu 2 vane',
      origin: 'work', year: '', tool: 'TIA Portal · E-CAD',
      short: 'Proiectare, scheme electrice și program pentru o stație cu două vane.',
      text: [
        'Ce face stația și unde e folosită (o poți păstra anonimă).',
        'Ce ai făcut: schemele electrice, tabloul, programul PLC, HMI-ul…',
        'Cum a mers punerea în funcțiune.',
      ],
      images: [],
      skills: ['Scheme electrice', 'PLC-uri Siemens S7', 'TIA Portal', 'Puneri în funcțiune'],
    },
    {
      title: 'Exoschelet pentru picior',
      origin: 'college', year: '', tool: 'CATIA V5',
      short: 'Un exoschelet care susține piciorul.',
      text: [
        'Ideea: pentru cine e și la ce ajută.',
        'Proiectarea mecanică: articulații, materiale, cum se prinde de picior.',
        'Motoare, senzori sau comandă, dacă a avut, și cât de departe a ajuns proiectul.',
      ],
      images: [],
      skills: ['CATIA V5', 'Proiectare mecanică'],
    },
  ],
};
