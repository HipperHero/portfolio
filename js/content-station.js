TEXT.en.plant = {
  title: 'This is what I do for work.',
  intro: 'A sewage pumping station, piece by piece: the wet well, the pumps, the control cabinet I design and program, and the SCADA screen watching over it all. Take the tour, click around, or test a few faults on purpose. This is a custom example I built for the site—much simpler than the real systems out on site, of course.',

  tour: [
    {
      title: 'The site', focus: 'site',
      text: 'My day-to-day mostly comes down to keeping things running smoothly—checking for program or equipment errors and making sure the SCADA link is solid. These stations handle a pretty important job: moving clean water and wastewater for people across the county. I’m not usually the main person designing a site from scratch, though I do pitch in on parts of the design when the team needs a hand.',
    },
    {
      title: 'Pumps', focus: 'pumps',
      text: 'I monitor how fast the tank is filling and can run both pumps simultaneously when needed, while alternating their roles after every three cycles to keep the wear even.',
    },
    {
      title: 'Instruments', focus: 'sensors',
      text: 'How the station tracks level? A radar sensor for measurement, backed up by an independent float switch for high level.',
    },
    {
      title: 'Cabinet', focus: 'cabinet',
      text: 'Most people never see what is inside this cabinet. It is where every component—PLC, protection, power supply, contactors, and the rest—comes together to run an autonomous site. It might look boring to some, but for the right eyes, it is the most interesting part.',
    },
    {
      title: 'PLC program', focus: 'plc',
      text: 'The program in TIA Portal: start and stop levels, alternation, alarms. This is the logic running live in the station right now.',
    },
    {
      title: 'SCADA', focus: 'scada',
      text: 'How the station talks to the control room: levels, pump states, alarms and trends from every site in one place. You can operate it on the right.',
    },
    {
      title: 'Commissioning', focus: 'scenarios',
      text: 'On site everything gets tested, and sometimes things go wrong. Try one of the fault scenarios and fix it like on a real commissioning.',
    },
  ],

  parts: {
    inlet:   { title: 'Inlet pipe', text: 'Where the sewage arrives, by gravity, from the network.' },
    pumps:   { title: 'Submersible pumps', text: 'Two pumps on guide rails: one duty, one standby.' },
    radar:   { title: 'Radar level sensor', text: 'The main level measurement, 4–20 mA into the PLC.' },
    float:   { title: 'High-level float switch', text: 'Independent backup: if the radar fails, the float still raises the alarm.' },
    valves:  { title: 'Check and gate valves', text: 'A check valve stops the water from flowing back; the gate valve isolates the pump for maintenance.' },
    cabinet: { title: 'Control cabinet', text: 'Click to open it.' },
    tank:    { title: 'To the treatment plant', text: 'Where the pumped water goes next.' },
  },

  cabinet: {
    title: 'Inside the cabinet',
    text: 'Designing a control cabinet is a team effort, and I am only one piece of it. Together, we choose each component using calculations for pump power, protections, power supply sizing, and site needs. Depending on the project, the setup usually centers on an S7-1200 with or without extra modules, plus a router for the SCADA connection. <br><br> Even so, the PLC program is my main territory and where I shine the most.',
  },
  plc: {
    title: 'The PLC program',
    text: 'The real logic behind the station, running live: watch the contacts close as the level changes.<br><br> Building a program from scratch is hard work and easily the most time-consuming part. You have to account for everything: how each pump runs, automatic logic, manual commands from the site or SCADA, and how human operators interact with it all. <br><br>I make plenty of mistakes along the way, though we try to catch them before the testing phase so things work right from the start. <br><br>You can never reach 100 percent perfection on the first try, yet most of the real problems I find in the field end up coming from electrical components rather than the code itself.',
  },

  notes: {
    rain:  'One stormy night, I got a call asking for help after heavy rain triggered a high-level alarm in SCADA as the wet well filled faster than both pumps could drain it. When I checked it during regular hours the next morning, the PLC logic was working fine—the real culprit was storm debris blocking the standby pump intake. After clearing it out and verifying the backup float switch, the level dropped back to normal. It taught me that clean code matters, yet solid backups and real-world checks matter just as much.',
    trip:  'One Thursday morning during my shift, the duty pump kept tripping its overload right after startup, throwing faults in SCADA before the station could catch up. At first, it looked like a problem with the start logic or the contactor inside the cabinet, so I checked the signals step by step. Everything on the PLC side was clean—the real cause was a worn cable seal letting moisture creep into the junction box and spike the current. It reminded me that a tripping breaker is usually the hardware asking for help, not the code misbehaving.',
    comms: 'One day, a station suddenly dropped off SCADA with a communication lost alarm. At first I thought it was only a network drop, but checking the cabinet showed a double issue: the router had lost its link while a frozen communication block on the PLC stopped it from reconnecting automatically. After resetting the router and fixing the retry logic inside the S7-1200, live data came straight back. It taught me to always check both ends of the link, because faults rarely travel alone.',
  },
};

TEXT.ro.plant = {
  title: 'La asta lucrez.',
  intro: 'Stații de pompare pentru canalizare: bazinul, pompele, tabloul pe care îl desenez și îl programez, și ecranul SCADA care le urmărește pe toate. Fă turul, dă clic prin stație sau strică ceva intenționat.',

  tour: [
    { title: 'Stația', focus: 'site',
      text: 'Scrie aici în câteva cuvinte ce e o stație de pompare și care e partea ta. De exemplu: apa uzată intră gravitațional în bazin, iar stația o ridică spre stația de epurare. Eu fac schemele și programul care o țin în funcțiune.' },
    { title: 'Pompele', focus: 'pumps',
      text: 'Cum lucrează pompele împreună: una activă, una de rezervă, alternând după fiecare ciclu ca să se uzeze egal.' },
    { title: 'Instrumentele', focus: 'sensors',
      text: 'Cum știe stația nivelul: un senzor radar pentru măsurare și un plutitor ca rezervă independentă pentru nivel maxim.' },
    { title: 'Schemele electrice', focus: 'cabinet',
      text: 'Tabloul: ce intră în scheme (alimentare, protecția motoarelor, contactoare, PLC, I/O) și cum îl planifici.' },
    { title: 'Programul PLC', focus: 'plc',
      text: 'Programul din TIA Portal: niveluri de pornire și oprire, alternare, alarme. Logica asta rulează acum, live, în stație.' },
    { title: 'SCADA', focus: 'scada',
      text: 'Cum vorbește stația cu dispeceratul: niveluri, stări ale pompelor, alarme și trenduri de la fiecare stație, într-un singur loc. O poți opera în dreapta.' },
    { title: 'Punerea în funcțiune', focus: 'scenarios',
      text: 'Pe șantier se testează totul și uneori lucrurile merg prost. Încearcă un scenariu de avarie și rezolvă-l ca la o punere în funcțiune reală.' },
  ],

  parts: {
    inlet:   { title: 'Conducta de intrare', text: 'Pe aici ajunge apa uzată, gravitațional, din rețea.' },
    pumps:   { title: 'Pompe submersibile', text: 'Două pompe pe bare de ghidaj: una activă, una de rezervă. Scrie aici ce iei de obicei în calcul pentru ele.' },
    radar:   { title: 'Senzor de nivel radar', text: 'Măsurarea principală a nivelului, 4–20 mA în PLC. De ce radar și nu ultrasonic într-un bazin?' },
    float:   { title: 'Plutitor nivel maxim', text: 'Rezervă independentă: dacă radarul cade, plutitorul tot dă alarma.' },
    valves:  { title: 'Clapete și vane', text: 'Clapeta de reținere oprește apa să curgă înapoi; vana izolează pompa pentru mentenanță.' },
    cabinet: { title: 'Tabloul de comandă', text: 'Dă clic ca să-l deschizi.' },
    tank:    { title: 'Spre stația de epurare', text: 'Unde merge mai departe apa pompată.' },
  },

  cabinet: {
    title: 'În interiorul tabloului',
    text: 'Scrie aici cum proiectezi un tablou ca ăsta: partea de forță, protecția motoarelor, contactoarele, PLC-ul și I/O, routerul pentru telemetrie. Dă clic pe o piesă.',
  },
  plc: {
    title: 'Programul PLC',
    text: 'Logica reală din spatele stației, live: urmărește cum se închid contactele când se schimbă nivelul. Scrie aici cum structurezi un program ca ăsta în TIA Portal.',
  },

  notes: {
    rain:  'Scrie aici o poveste reală: o noapte cu ploaie puternică, ce s-a întâmplat la stație și ce ai învățat.',
    trip:  'Scrie aici o poveste reală: o pompă care a declanșat pe șantier, ce a cauzat-o și cum ai găsit problema.',
    comms: 'Scrie aici o poveste reală: o stație care a pierdut legătura cu SCADA și cum ai readus-o.',
  },
};
