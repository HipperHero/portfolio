const Station = (() => {
  const WELL_X = -2.6;
  const WELL_WIDTH = 4;
  const WELL_DEPTH = 3;
  const WELL_HEIGHT = 4.4;
  const FLOOR = -WELL_HEIGHT;

  const HIGH_LEVEL = 0.92;
  const PUMP_CAPACITY = 0.06;

  const state = {
    level: 0.35,
    mode: ['auto', 'auto'],
    duty: 0,
    call: [false, false],
    running: [false, false],
    starts: [0, 0],
    fault: [false, false],
    comms: true,
    set: { start: 0.6, stop: 0.2, standby: 0.78 },
    rainLeft: 0,
    rainBoost: 0.075,
    time: 0,
    inflow: 0,
    outflow: 0,
  };

  let active = false;
  let renderer, scene, camera, canvas;
  let visuals = null;
  const highlight = { cabinet: false };

  const UI = {
    en: {
      tour: 'Tour', prev: '← Back', next: 'Next →',
      close: 'Close ×', live: 'Live',
      liveText: {
        inlet: 'Inflow {v} l/s', pumps: 'P1 {p1} · P2 {p2}', radar: 'Level {m} m ({p} %)',
        float: 'LSHH {s}', valves: 'Pumped {v} l/s', tank: 'Pumped {v} l/s', cabinet: '',
      },
      run: 'RUN', stop: 'STOP', trip: 'TRIP', ok: 'OK', high: 'HIGH',
      tabs: { cabinet: 'Cabinet', plc: 'PLC program' },
      cab: {
        Q0: 'Main switch', Q1: 'Motor protection P1', Q2: 'Motor protection P2', K1: 'Contactor P1', K2: 'Contactor P2',
        G1: '24 V DC supply', A1: 'PLC', A3: '4G router', X1: 'Terminals',
        tripped: 'TRIPPED', resetHint: 'click to reset', restartHint: 'click to restart', rebooting: 'restarting…',
        msg: {
          Q0: 'Main switch -Q0: the whole cabinet is fed from here.',
          Q1: 'Motor protection -Q1 for P1: {s}.', Q2: 'Motor protection -Q2 for P2: {s}.',
          K1: 'Contactor -K1 for P1: {s}.', K2: 'Contactor -K2 for P2: {s}.',
          G1: '24 V DC supply -G1: feeds the PLC, the sensors and the router.',
          A3ok: 'Router -A3: 4G link and VPN to SCADA, all fine.', A3boot: 'Router -A3 is restarting…',
          X1: 'Terminals -X1: field wiring from the pumps, the radar and the float.',
          reset: '-Q{n} reset. P{n} is available again.',
        },
      },
      ladder: {
        nw: ['Duty pump: start', 'Standby pump: start', 'Stop and swap duty', 'High-level alarm'],
        startLvl: 'L ≥ start', standbyLvl: 'L ≥ standby', stopLvl: 'L ≤ stop', auto: 'AUTO', trip: 'TRIP', float: 'LSHH',
        duty: 'Duty P{n}', standby: 'Standby P{n}', reset: 'R + swap', alarm: 'Alarm',
      },
      op: {
        title: 'Operator · PS-01', pump: 'Pump {n}', modes: { auto: 'Auto', hand: 'Hand', off: 'Off' },
        start: 'Start level', stop: 'Stop level', noComms: 'No connection to PS-01: commands are not possible.',
      },
      sc: {
        title: 'Fault scenarios', intro: 'Break something on purpose and fix it, like on a real commissioning.',
        rain: {
          name: 'Rain storm at night', brief: 'Heavy rain at 3 a.m., and Pump 2 was left in OFF after maintenance.',
          tasks: ['Put Pump 2 back in Auto (or Hand) from SCADA', 'Keep the level under high-high until the storm passes'],
          fail: 'High-high level. In real life: overflow, and a phone call at 3 a.m.',
        },
        trip: {
          name: 'Pump 1 trips', brief: 'Pump 1 tripped on thermal overload. Pump 2 takes over, but you are one pump short.',
          tasks: ['Acknowledge the alarm on SCADA', 'Open the cabinet and reset the motor protection -Q1'],
        },
        comms: {
          name: 'Comms lost', brief: 'SCADA lost the connection to PS-01. The station runs, but nobody can see it.',
          tasks: ['Open the cabinet and restart the router -A3', 'Acknowledge the alarm on SCADA'],
        },
        storm: 'Storm: {s} s left', solved: 'Solved ✓', failed: 'Failed', again: 'Try again', done: 'Close', abort: 'Stop scenario',
        fromSite: 'From site',
      },
      ev: {
        trip: 'PS-01 · P{n} thermal overload TRIP', tripReset: 'PS-01 · P{n} protection reset',
        commsLost: 'PS-01 · communication LOST', commsBack: 'PS-01 · communication restored',
        mode: 'PS-01 · P{n} set to {m}', setpoint: 'PS-01 · {k} set to {v} %',
      },
      online: '{n} / 5 sites online', noComms: 'NO COMMS', commsFail: 'FAIL',
      hmi: { trip: 'TRIP', manual: 'MANUAL', auto: 'Auto', off: 'Pumps off', rain: '☂ Rain storm' },
    },
    ro: {
      tour: 'Tur', prev: '← Înapoi', next: 'Înainte →',
      close: 'Închide ×', live: 'Live',
      liveText: {
        inlet: 'Debit intrare {v} l/s', pumps: 'P1 {p1} · P2 {p2}', radar: 'Nivel {m} m ({p} %)',
        float: 'LSHH {s}', valves: 'Pompat {v} l/s', tank: 'Pompat {v} l/s', cabinet: '',
      },
      run: 'MERGE', stop: 'OPRIT', trip: 'DECLANȘAT', ok: 'OK', high: 'MAXIM',
      tabs: { cabinet: 'Tablou', plc: 'Program PLC' },
      cab: {
        Q0: 'Separator general', Q1: 'Protecție motor P1', Q2: 'Protecție motor P2', K1: 'Contactor P1', K2: 'Contactor P2',
        G1: 'Sursă 24 V DC', A1: 'PLC', A3: 'Router 4G', X1: 'Cleme',
        tripped: 'DECLANȘAT', resetHint: 'clic pentru reset', restartHint: 'clic pentru repornire', rebooting: 'repornește…',
        msg: {
          Q0: 'Separatorul general -Q0: tot tabloul se alimentează de aici.',
          Q1: 'Protecția motorului -Q1 pentru P1: {s}.', Q2: 'Protecția motorului -Q2 pentru P2: {s}.',
          K1: 'Contactorul -K1 pentru P1: {s}.', K2: 'Contactorul -K2 pentru P2: {s}.',
          G1: 'Sursa 24 V DC -G1: alimentează PLC-ul, senzorii și routerul.',
          A3ok: 'Routerul -A3: legătura 4G și VPN-ul spre SCADA, totul în regulă.', A3boot: 'Routerul -A3 repornește…',
          X1: 'Clemele -X1: cablajul din teren de la pompe, radar și plutitor.',
          reset: '-Q{n} resetat. P{n} e din nou disponibilă.',
        },
      },
      ladder: {
        nw: ['Pompa activă: pornire', 'Pompa de rezervă: pornire', 'Oprire și schimbare', 'Alarmă nivel maxim'],
        startLvl: 'N ≥ pornire', standbyLvl: 'N ≥ rezervă', stopLvl: 'N ≤ oprire', auto: 'AUTO', trip: 'DECL', float: 'LSHH',
        duty: 'Activă P{n}', standby: 'Rezervă P{n}', reset: 'R + schimb', alarm: 'Alarmă',
      },
      op: {
        title: 'Operator · PS-01', pump: 'Pompa {n}', modes: { auto: 'Auto', hand: 'Manual', off: 'Oprit' },
        start: 'Nivel pornire', stop: 'Nivel oprire', noComms: 'Fără legătură cu PS-01: comenzile nu sunt posibile.',
      },
      sc: {
        title: 'Scenarii de avarie', intro: 'Strică ceva intenționat și repară-l, ca la o punere în funcțiune reală.',
        rain: {
          name: 'Furtună noaptea', brief: 'Ploaie puternică la 3 dimineața, iar Pompa 2 a rămas pe OPRIT după mentenanță.',
          tasks: ['Pune Pompa 2 înapoi pe Auto (sau Manual) din SCADA', 'Ține nivelul sub maxim până trece furtuna'],
          fail: 'Nivel maxim-maxim. În realitate: deversare și un telefon la 3 dimineața.',
        },
        trip: {
          name: 'Pompa 1 declanșează', brief: 'Pompa 1 a declanșat la suprasarcină termică. Pompa 2 preia, dar ai o pompă în minus.',
          tasks: ['Confirmă alarma în SCADA', 'Deschide tabloul și resetează protecția motorului -Q1'],
        },
        comms: {
          name: 'Comunicație pierdută', brief: 'SCADA a pierdut legătura cu PS-01. Stația merge, dar nimeni nu o vede.',
          tasks: ['Deschide tabloul și repornește routerul -A3', 'Confirmă alarma în SCADA'],
        },
        storm: 'Furtună: încă {s} s', solved: 'Rezolvat ✓', failed: 'Eșuat', again: 'Încearcă din nou', done: 'Închide', abort: 'Oprește scenariul',
        fromSite: 'De pe șantier',
      },
      ev: {
        trip: 'PS-01 · P{n} declanșare suprasarcină', tripReset: 'PS-01 · P{n} protecție resetată',
        commsLost: 'PS-01 · comunicație PIERDUTĂ', commsBack: 'PS-01 · comunicație restabilită',
        mode: 'PS-01 · P{n} pus pe {m}', setpoint: 'PS-01 · {k} setat la {v} %',
      },
      online: '{n} / 5 stații online', noComms: 'FĂRĂ COM.', commsFail: 'EROARE',
      hmi: { trip: 'DECLANȘAT', manual: 'MANUAL', auto: 'Auto', off: 'Pompe oprite', rain: '☂ Ploaie torențială' },
    },
  };
  const ui = key => lookup(UI[Site.lang] || UI.en, key) ?? lookup(UI.en, key) ?? '';
  const story = key => lookup(TEXT[Site.lang]?.plant, key) ?? lookup(TEXT.en.plant, key) ?? '';

  const available = i => !state.fault[i] && state.mode[i] !== 'off';

  function simulate(dt) {
    state.time += dt;
    if (state.rainLeft > 0) state.rainLeft = Math.max(0, state.rainLeft - dt);
    state.inflow = 0.035 + 0.01 * Math.sin(state.time * 0.5) + (state.rainLeft > 0 ? state.rainBoost : 0);

    const autoPumps = [0, 1].filter(i => state.mode[i] === 'auto' && !state.fault[i]);
    const first = autoPumps.includes(state.duty) ? state.duty : autoPumps[0];
    const second = autoPumps.find(i => i !== first);
    state.first = first ?? state.duty;
    state.second = second ?? 1 - state.first;

    if (first !== undefined && !state.call[first] && state.level >= state.set.start) state.call[first] = true;
    if (second !== undefined && !state.call[second] && state.level >= state.set.standby) state.call[second] = true;
    if (state.level <= state.set.stop && (state.call[0] || state.call[1])) {
      state.call = [false, false];
      state.duty = 1 - state.duty;
    }
    for (let i = 0; i < 2; i++) {
      if (state.mode[i] !== 'auto' || state.fault[i]) state.call[i] = false;
      const run = available(i) && (state.mode[i] === 'hand' || state.call[i]);
      if (run && !state.running[i]) state.starts[i]++;
      state.running[i] = run;
    }

    state.outflow = (state.running[0] + state.running[1]) * PUMP_CAPACITY;
    state.level = clamp(state.level + (state.inflow - state.outflow) * dt);
  }

  const previous = { running: [false, false], high: false, rain: false };
  let trendTimer = 0;

  function report(dt) {
    if (!state.comms) return;
    for (let i = 0; i < 2; i++) {
      if (state.running[i] !== previous.running[i]) {
        Scada.event(state.running[i] ? 'pumpStart' : 'pumpStop', 'info', { s: 'PS-01', n: i + 1 });
        previous.running[i] = state.running[i];
      }
    }
    const high = state.level >= HIGH_LEVEL;
    if (high !== previous.high) {
      Scada.event(high ? 'high' : 'highClear', high ? 'alarm' : 'ok');
      previous.high = high;
    }
    const raining = state.rainLeft > 0;
    if (raining && !previous.rain) Scada.event('rain', 'info');
    previous.rain = raining;

    trendTimer += dt;
    if (trendTimer >= 0.5) {
      trendTimer = 0;
      Scada.addTrendPoint(state.level, state.inflow * 1000);
    }
  }

  function setMode(i, mode) {
    if (!state.comms || state.mode[i] === mode) return;
    state.mode[i] = mode;
    Scada.event('mode', 'info', { n: i + 1, m: ui('op.modes.' + mode).toUpperCase() });
    renderOperator();
  }

  function trip(i) {
    state.fault[i] = true;
    Scada.event('trip', 'alarm', { n: i + 1 });
  }

  function resetTrip(i) {
    if (!state.fault[i]) return false;
    state.fault[i] = false;
    if (state.comms) Scada.event('tripReset', 'ok', { n: i + 1 });
    return true;
  }

  function setComms(on) {
    if (state.comms === on) return;
    state.comms = on;
    Scada.event(on ? 'commsBack' : 'commsLost', on ? 'ok' : 'alarm');
    if (on) previous.running = state.running.slice();
    renderOperator();
  }

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, ...extra });

  function box(w, h, d, material, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    return mesh;
  }

  function buildScene() {
    canvas = $('#station-canvas');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, 1, 0.5, 200);

    scene.add(new THREE.HemisphereLight(0xe6eeff, 0x0a0d10, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 1.1);
    sun.position.set(5, 8, 7);
    scene.add(sun);

    const concrete = mat(0x6c767d, { roughness: 0.9 });
    const concreteDark = mat(0x545e65, { roughness: 0.9 });
    const steel = mat(0xb9c1c5, { metalness: 0.7, roughness: 0.3 });
    const yellow = mat(0xffc21a, { roughness: 0.5 });
    const halfW = WELL_WIDTH / 2 + 0.2;

    const ground = mat(0x1f2a31, { roughness: 0.95 });
    for (const [x0, x1, z0, z1] of [
      [-8, WELL_X - halfW, -5, WELL_DEPTH / 2 + 0.2],
      [WELL_X + halfW, 8, -5, WELL_DEPTH / 2 + 0.2],
      [WELL_X - halfW, WELL_X + halfW, -5, -WELL_DEPTH / 2 - 0.2],
    ]) {
      scene.add(box(x1 - x0, 0.5, z1 - z0, ground, (x0 + x1) / 2, -0.25, (z0 + z1) / 2));
    }

    scene.add(box(WELL_WIDTH + 0.4, 0.25, WELL_DEPTH + 0.4, concreteDark, WELL_X, FLOOR - 0.12, 0));
    scene.add(box(WELL_WIDTH + 0.4, WELL_HEIGHT + 0.3, 0.2, concrete, WELL_X, FLOOR / 2 + 0.15, -WELL_DEPTH / 2 - 0.1));
    for (const side of [-1, 1]) {
      scene.add(box(0.2, WELL_HEIGHT + 0.3, WELL_DEPTH + 0.4, concrete, WELL_X + side * (WELL_WIDTH / 2 + 0.1), FLOOR / 2 + 0.15, 0));
    }
    scene.add(box(WELL_WIDTH + 0.4, WELL_HEIGHT + 0.3, 0.06, new THREE.MeshStandardMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.08, depthWrite: false }), WELL_X, FLOOR / 2 + 0.15, WELL_DEPTH / 2 + 0.1));
    scene.add(box(WELL_WIDTH + 0.8, 0.2, 0.4, concreteDark, WELL_X, 0.1, -WELL_DEPTH / 2 - 0.3));

    const marks = {};
    for (const [key, color] of [['high', 0xff3d33], ['standby', 0xff9a1a], ['start', 0xffc21a], ['stop', 0x3be37f]]) {
      marks[key] = box(WELL_WIDTH - 0.2, 0.04, 0.02, new THREE.MeshBasicMaterial({ color }), WELL_X, 0, -WELL_DEPTH / 2 + 0.02);
      scene.add(marks[key]);
    }

    const water = new THREE.Mesh(new THREE.BoxGeometry(WELL_WIDTH - 0.02, 1, WELL_DEPTH - 0.02), new THREE.MeshStandardMaterial({ color: 0x2a74c9, transparent: true, opacity: 0.72, roughness: 0.15, metalness: 0.1, depthWrite: false }));
    scene.add(water);
    const surface = new THREE.Mesh(new THREE.PlaneGeometry(WELL_WIDTH - 0.02, WELL_DEPTH - 0.02, 24, 16), new THREE.MeshStandardMaterial({ color: 0x5aa6f0, transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.2 }));
    surface.rotation.x = -Math.PI / 2;
    scene.add(surface);
    const surfaceRest = surface.geometry.attributes.position.array.slice();

    const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.6, 20), mat(0x8a6a4a, { roughness: 0.8 }));
    inlet.rotation.z = Math.PI / 2;
    inlet.position.set(WELL_X - WELL_WIDTH / 2 - 0.5, -1.1, 0.4);
    scene.add(inlet);
    const streamMat = new THREE.MeshStandardMaterial({ color: 0x6fb4ff, transparent: true, opacity: 0.55, depthWrite: false });
    const stream = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1, 0.32), streamMat);
    scene.add(stream);

    const flowCanvas = document.createElement('canvas');
    flowCanvas.width = 64;
    flowCanvas.height = 8;
    const fc = flowCanvas.getContext('2d');
    fc.fillStyle = '#8f999f';
    fc.fillRect(0, 0, 64, 8);
    fc.fillStyle = '#3a8dff';
    fc.fillRect(0, 0, 24, 8);

    const pipe = (points, radius) => {
      const texture = new THREE.CanvasTexture(flowCanvas);
      texture.wrapS = THREE.RepeatWrapping;
      const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.04);
      texture.repeat.set(curve.getLength() / 0.6, 1);
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 90, radius, 10, false), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.4, metalness: 0.3 })));
      return texture;
    };

    const pumps = [-1, 1].map(side => {
      const x = WELL_X + side;
      const group = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.7, 24), mat(0x3d6fb0, { roughness: 0.4 }));
      body.position.y = 0.35;
      group.add(body);
      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 24), steel);
      motor.position.y = 1.05;
      group.add(motor);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 30), new THREE.MeshStandardMaterial({ color: 0x1a2a20, emissive: 0x3be37f, emissiveIntensity: 0 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 1.15;
      group.add(ring);
      group.add(box(0.08, WELL_HEIGHT, 0.08, steel, 0, WELL_HEIGHT / 2, -0.5));
      group.position.set(x, FLOOR, -0.55);
      scene.add(group);
      const flow = pipe([[x, FLOOR + 1.45, -0.55], [x, -1, -0.55], [x, 0.55, -0.55], [x + 0.4, 0.75, -0.55]], 0.16);
      return { ring, flow };
    });
    const header = pipe([[WELL_X - 1.4, 0.75, -0.55], [WELL_X + 2.6, 0.75, -0.55], [1.4, 0.75, -0.55], [2.4, 1.25, -0.55]], 0.2);

    const valveBody = mat(0x22303a, { roughness: 0.5 });
    const wheel = mat(0xc0262d, { roughness: 0.5 });
    for (const side of [-1, 1]) {
      const x = WELL_X + side;
      scene.add(box(0.36, 0.3, 0.36, valveBody, x, 0.25, -0.55));
      const hand = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 20), wheel);
      hand.position.set(x, 0.25, -0.3);
      scene.add(hand);
    }

    const floatCable = box(0.02, 1, 0.02, mat(0x222222), 0, 0, 0);
    scene.add(floatCable);
    const float = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff3d33, emissiveIntensity: 0, roughness: 0.5 }));
    scene.add(float);

    scene.add(box(1.2, 0.08, 0.12, steel, WELL_X + 1.2, 0.35, 1));
    scene.add(box(0.24, 0.3, 0.24, yellow, WELL_X + 1.6, 0.18, 1));
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), new THREE.MeshBasicMaterial({ color: 0x3be37f, transparent: true, opacity: 0.7 }));
    scene.add(beam);

    const kiosk = box(1.1, 1.7, 0.6, mat(0xc9cfd1, { emissive: 0x3be37f, emissiveIntensity: 0 }), WELL_X + 3.3, 0.85, 0.9);
    scene.add(kiosk);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: 0x331010, emissive: 0xff3d33, emissiveIntensity: 0 }));
    beacon.position.set(WELL_X + 3.3, 1.85, 0.9);
    scene.add(beacon);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 14).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x10200f, emissive: 0x3be37f, emissiveIntensity: 1.5 }));
    lamp.position.set(WELL_X + 3.55, 1.2, 1.21);
    scene.add(lamp);

    const tankX = 4.6;
    const tankZ = -0.6;
    const tankR = 2.2;
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(tankR, tankR, 1.3, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0x7c868d, roughness: 0.9, side: THREE.DoubleSide }));
    wall.position.set(tankX, 0.65, tankZ);
    scene.add(wall);
    const tankWater = new THREE.Mesh(new THREE.CylinderGeometry(tankR - 0.05, tankR - 0.05, 0.05, 48), new THREE.MeshStandardMaterial({ color: 0x3f86c9, roughness: 0.15, metalness: 0.2 }));
    tankWater.position.set(tankX, 1.05, tankZ);
    scene.add(tankWater);
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.6, 16), steel);
    column.position.set(tankX, 0.8, tankZ);
    scene.add(column);
    const bridge = new THREE.Group();
    bridge.add(box(tankR, 0.12, 0.4, yellow, tankR / 2, 0, 0));
    bridge.add(box(0.08, 0.5, 0.08, steel, tankR - 0.1, -0.25, 0));
    bridge.position.set(tankX, 1.55, tankZ);
    scene.add(bridge);

    visuals = { water, surface, surfaceRest, stream, streamMat, pumps, header, beam, beacon, lamp, bridge, marks, kiosk, float, floatCable };

    anchors = {
      inlet:   new THREE.Vector3(WELL_X - WELL_WIDTH / 2 - 0.6, -0.9, 0.4),
      pumps:   new THREE.Vector3(WELL_X, FLOOR + 1.2, -0.55),
      radar:   new THREE.Vector3(WELL_X + 1.6, 0.45, 1),
      float:   new THREE.Vector3(WELL_X + 1.3, FLOOR + HIGH_LEVEL * WELL_HEIGHT, 0.9),
      valves:  new THREE.Vector3(WELL_X - 1, 0.45, -0.55),
      cabinet: new THREE.Vector3(WELL_X + 3.3, 1.75, 0.9),
      tank:    new THREE.Vector3(4.6, 1.6, -0.6),
    };

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const k = Math.max(1.12, 1.75 / camera.aspect);
      camera.position.set(4.5 * k, 4.6 * k, 14 * k);
      camera.lookAt(1, -0.7, 0);
      camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(canvas);
  }

  function animateScene(dt, time) {
    const v = visuals;
    const height = Math.max(0.02, state.level * WELL_HEIGHT);
    v.water.scale.y = height;
    v.water.position.set(WELL_X, FLOOR + height / 2, 0);

    const pos = v.surface.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = v.surfaceRest[i * 3];
      const y = v.surfaceRest[i * 3 + 1];
      pos.array[i * 3 + 2] = Math.sin(x * 3 + state.time * 2.2) * 0.03 * (1 + state.outflow * 10) + Math.cos(y * 4 + state.time * 1.7) * 0.025;
    }
    pos.needsUpdate = true;
    v.surface.position.set(WELL_X, FLOOR + height + 0.01, 0);

    const streamTop = -1.35;
    const streamBottom = FLOOR + height;
    v.stream.scale.y = Math.max(0.01, streamTop - streamBottom);
    v.stream.scale.x = v.stream.scale.z = 0.6 + state.inflow * 8;
    v.stream.position.set(WELL_X - WELL_WIDTH / 2 + 0.15, (streamTop + streamBottom) / 2, 0.4);
    v.streamMat.opacity = 0.25 + state.inflow * 4;

    v.beam.scale.y = Math.max(0.01, 0.18 - streamBottom);
    v.beam.position.set(WELL_X + 1.6, (0.03 + streamBottom) / 2, 1);

    v.pumps.forEach((pump, i) => {
      pump.ring.material.emissiveIntensity = state.running[i] ? 1.8 : 0;
      if (state.running[i]) pump.flow.offset.x -= dt * 1.6;
    });
    if (state.outflow > 0) v.header.offset.x -= dt * 1.6 * (state.outflow / PUMP_CAPACITY);

    v.bridge.rotation.y += dt * 0.25;
    v.beacon.material.emissiveIntensity = (state.level >= HIGH_LEVEL || state.fault[0] || state.fault[1]) && Math.sin(time * 12) > 0 ? 2.5 : 0;

    for (const key of ['stop', 'start', 'standby']) v.marks[key].position.y = FLOOR + state.set[key] * WELL_HEIGHT;
    v.marks.high.position.y = FLOOR + HIGH_LEVEL * WELL_HEIGHT;

    const floatRest = FLOOR + HIGH_LEVEL * WELL_HEIGHT;
    const floatY = Math.max(floatRest, Math.min(floatRest + 0.25, FLOOR + height + 0.05));
    v.float.position.set(WELL_X + 1.3, floatY, 0.9);
    v.floatCable.scale.y = 0.2 - floatY;
    v.floatCable.position.set(WELL_X + 1.3, (0.2 + floatY) / 2, 0.9);
    v.float.material.emissiveIntensity = state.level >= HIGH_LEVEL ? 1.2 : 0;

    v.kiosk.material.emissiveIntensity = highlight.cabinet ? 0.35 + Math.sin(time * 4) * 0.2 : 0;
    v.lamp.material.emissiveIntensity = state.mode.includes('auto') ? 1.5 : 0.2;

    renderer.render(scene, camera);
    placeHotspots();
  }

  let anchors = {};
  const PARTS = ['inlet', 'pumps', 'radar', 'float', 'valves', 'cabinet', 'tank'];
  let openPart = null;

  function buildHotspots() {
    $('#hotspots').innerHTML = PARTS.map((key, i) => `
      <button class="hotspot" data-part="${key}" style="left:-99px;top:-99px">
        <i>${i + 1}</i><span>${story(`parts.${key}.title`)}</span>
      </button>`).join('');
  }

  function placeHotspots() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const point = new THREE.Vector3();
    $$('#hotspots .hotspot').forEach(dot => {
      const anchor = anchors[dot.dataset.part];
      if (!anchor) return;
      point.copy(anchor).project(camera);
      dot.style.left = `${((point.x + 1) / 2) * w}px`;
      dot.style.top = `${((1 - point.y) / 2) * h}px`;
    });
  }

  function liveValue(key) {
    const m = (state.level * WELL_HEIGHT).toFixed(2);
    const pump = i => state.fault[i] ? ui('trip') : state.running[i] ? ui('run') : ui('stop');
    return fillIn(ui('liveText.' + key), {
      v: Math.round((key === 'inlet' ? state.inflow : state.outflow) * 1000),
      m, p: Math.round(state.level * 100),
      p1: pump(0), p2: pump(1),
      s: state.level >= HIGH_LEVEL ? ui('high') : ui('ok'),
    });
  }

  function showPart(key) {
    if (key === 'cabinet') {
      openCabinet('cabinet');
      return;
    }
    openPart = key;
    const card = $('#part-card');
    card.hidden = false;
    card.innerHTML = `
      <button class="link-button close" data-close>${ui('close')}</button>
      <h3>${story(`parts.${key}.title`)}</h3>
      <p>${story(`parts.${key}.text`)}</p>
      <p class="live"><b>${ui('live')}</b> <span id="part-live">${liveValue(key)}</span></p>`;
    $$('#hotspots .hotspot').forEach(dot => dot.classList.toggle('open', dot.dataset.part === key));
  }

  function closePart() {
    openPart = null;
    $('#part-card').hidden = true;
    $$('#hotspots .hotspot').forEach(dot => dot.classList.remove('open'));
  }

  let cabinetTab = null;
  let routerBooting = false;
  let cabinetMessage = '';

  function cabinetSvg() {
    const c = key => ui('cab.' + key);
    const part = (id, x, y, w, h, inner, labelY = y - 8) => `
      <g class="part" data-part="${id}">
        <rect class="hit" x="${x - 4}" y="${y - 22}" width="${w + 8}" height="${h + 28}"/>
        <rect class="body" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>
        ${inner}
        <text class="tag" x="${x + w / 2}" y="${labelY}">-${id}</text>
      </g>`;
    const mpcb = (id, x) => part(id, x, 62, 46, 66, `
      <rect class="lever" x="${x + 15}" y="74" width="16" height="20" rx="2"/>
      <text class="state" x="${x + 23}" y="116">I</text>
      <rect class="flag" x="${x + 3}" y="98" width="40" height="12"/>`);
    const contactor = (id, x) => part(id, x, 62, 46, 66, `
      <rect class="window" x="${x + 13}" y="76" width="20" height="14"/>
      <circle class="pilot" cx="${x + 23}" cy="110" r="6"/>`);
    const leds = (x, y, n, cls) => Array.from({ length: n }, (_, i) => `<rect class="led ${cls}" x="${x}" y="${y + i * 9}" width="7" height="5"/>`).join('');

    return `<svg viewBox="0 0 560 400" role="img" aria-label="${c('A1')}">
      <rect class="enclosure" x="8" y="8" width="544" height="384" rx="8"/>
      <rect class="plate" x="26" y="26" width="508" height="348"/>
      <rect class="rail" x="34" y="88" width="492" height="12"/>
      ${part('Q0', 44, 54, 70, 82, `<circle cx="79" cy="95" r="22" class="dial"/><rect class="handle" x="72" y="72" width="14" height="46" rx="4"/>`)}
      ${mpcb('Q1', 134)}
      ${mpcb('Q2', 192)}
      ${contactor('K1', 262)}
      ${contactor('K2', 320)}
      ${part('G1', 396, 60, 120, 70, `<text class="small" x="456" y="100">24 V DC</text><circle class="pilot on" cx="500" cy="72" r="5"/>`)}
      <rect class="duct" x="34" y="150" width="492" height="22"/>
      <rect class="rail" x="34" y="222" width="492" height="12"/>
      ${part('A1', 44, 192, 252, 74, `
        <rect class="cpu" x="48" y="196" width="96" height="66"/>
        <text class="small light" x="96" y="216">CPU</text>
        <rect class="led run" x="56" y="226" width="12" height="7"/><rect class="led err" x="56" y="238" width="12" height="7"/>
        <rect class="module" x="150" y="196" width="68" height="66"/>${leds(158, 202, 6, 'di')}<text class="small" x="196" y="256">DI</text>
        <rect class="module" x="222" y="196" width="68" height="66"/>${leds(230, 202, 6, 'dq')}<text class="small" x="262" y="256">DQ</text>`)}
      ${part('A3', 346, 192, 110, 74, `
        <path class="antenna" d="M440 192V160"/><circle class="antenna-tip" cx="440" cy="158" r="4"/>
        <rect class="led net" x="360" y="214" width="12" height="7"/><rect class="led vpn" x="380" y="214" width="12" height="7"/>
        <text class="small" x="398" y="252">4G · VPN</text>`)}
      <rect class="duct" x="34" y="284" width="492" height="22"/>
      ${part('X1', 44, 322, 472, 36, Array.from({ length: 34 }, (_, i) => `<rect class="terminal" x="${50 + i * 13.6}" y="326" width="10" height="28"/>`).join(''), 318)}
    </svg>`;
  }

  function ladderSvg() {
    const L = key => ui('ladder.' + key);
    const rows = [
      { contacts: [['startLvl', 'no'], ['auto', 'no'], ['trip', 'nc']], seal: true, coil: fillIn(L('duty'), { n: state.first + 1 }) },
      { contacts: [['standbyLvl', 'no'], ['auto', 'no'], ['trip', 'nc']], seal: true, coil: fillIn(L('standby'), { n: state.second + 1 }) },
      { contacts: [['stopLvl', 'no']], coil: L('reset'), reset: true },
      { contacts: [['float', 'no']], coil: L('alarm') },
    ];
    const xs = [130, 250, 370];
    let svg = '<svg viewBox="0 0 680 420" role="img" aria-label="Ladder">';
    svg += '<path class="rail-l" d="M24 36V410M656 36V410"/>';
    rows.forEach((row, r) => {
      const y = 70 + r * 96;
      svg += `<text class="nw" x="34" y="${y - 44}">NW ${r + 1} · ${L('nw')[r]}</text>`;
      let x = 24;
      row.contacts.forEach(([label, kind], j) => {
        const cx = xs[j];
        svg += `<path class="wire" id="lw${r}_${j}" d="M${x} ${y}H${cx - 14}"/>`;
        svg += `<g class="contact" id="lc${r}_${j}"><path d="M${cx - 14} ${y - 14}V${y + 14}M${cx + 14} ${y - 14}V${y + 14}${kind === 'nc' ? `M${cx - 12} ${y + 12}L${cx + 12} ${y - 12}` : ''}"/></g>`;
        svg += `<text class="lbl" x="${cx}" y="${y - 20}">${L(label)}</text>`;
        x = cx + 14;
      });
      if (row.seal) {
        const cx = xs[0];
        svg += `<path class="wire" id="ls${r}" d="M${cx - 50} ${y}V${y + 30}H${cx - 14}M${cx + 14} ${y + 30}H${cx + 50}V${y}"/>`;
        svg += `<g class="contact" id="lsc${r}"><path d="M${cx - 14} ${y + 18}V${y + 42}M${cx + 14} ${y + 18}V${y + 42}"/></g>`;
      }
      svg += `<path class="wire" id="lw${r}_${row.contacts.length}" d="M${x} ${y}H540"/>`;
      svg += `<g class="coil" id="lq${r}"><path d="M546 ${y - 14}Q536 ${y} 546 ${y + 14}M574 ${y - 14}Q584 ${y} 574 ${y + 14}"/>${row.reset ? `<text class="rs" x="560" y="${y + 5}">R</text>` : ''}</g>`;
      svg += `<text class="lbl" x="560" y="${y - 20}">${row.coil}</text>`;
      svg += `<path class="wire" id="lt${r}" d="M580 ${y}H656"/>`;
    });
    return svg + '</svg>';
  }

  let ladderKey = '';
  function updateLadder() {
    const key = `${state.first}${state.second}${Site.lang}`;
    if (key !== ladderKey) {
      ladderKey = key;
      $('#cabinet-drawing').innerHTML = ladderSvg();
    }
    const s = state.set;
    const f = state.first;
    const b = state.second;
    const rungs = [
      { pass: [state.level >= s.start, state.mode[f] === 'auto', !state.fault[f]], seal: state.call[f], on: state.call[f] },
      { pass: [state.level >= s.standby, state.mode[b] === 'auto', !state.fault[b]], seal: state.call[b], on: state.call[b] },
      { pass: [state.level <= s.stop], on: state.level <= s.stop },
      { pass: [state.level >= HIGH_LEVEL], on: state.level >= HIGH_LEVEL },
    ];
    const set = (id, on) => document.getElementById(id)?.classList.toggle('hot', on);
    rungs.forEach((rung, r) => {
      let flow = true;
      rung.pass.forEach((pass, j) => {
        set(`lw${r}_${j}`, flow);
        set(`lc${r}_${j}`, pass);
        flow = flow && (j === 0 && rung.seal ? pass || rung.seal : pass);
      });
      set(`lw${r}_${rung.pass.length}`, flow);
      if (rung.seal !== undefined) {
        set(`ls${r}`, rung.seal);
        set(`lsc${r}`, rung.seal);
      }
      set(`lq${r}`, rung.on);
      set(`lt${r}`, rung.on);
    });
  }

  function updateCabinet() {
    const svg = $('#cabinet-drawing svg');
    if (!svg) return;
    const part = id => svg.querySelector(`[data-part="${id}"]`);
    [0, 1].forEach(i => {
      part(`Q${i + 1}`)?.classList.toggle('tripped', state.fault[i]);
      part(`K${i + 1}`)?.classList.toggle('on', state.running[i]);
    });
    const router = part('A3');
    router?.classList.toggle('down', !state.comms && !routerBooting);
    router?.classList.toggle('booting', routerBooting);
    part('A1')?.classList.toggle('fault', state.fault[0] || state.fault[1]);
    const want = scenario?.status === 'running' ? scenario.wants?.() : null;
    $$('.part', svg).forEach(g => g.classList.toggle('attention', g.dataset.part === want));
  }

  function renderCabinet() {
    const view = $('#cabinet-view');
    if (!cabinetTab) {
      view.hidden = true;
      return;
    }
    view.hidden = false;
    const plc = cabinetTab === 'plc';
    $$('#cabinet-view .tabs button[data-tab]').forEach(b => {
      b.textContent = ui('tabs.' + b.dataset.tab);
      b.classList.toggle('on', b.dataset.tab === cabinetTab);
    });
    $('#cabinet-close').textContent = ui('close');
    $('#cabinet-title').innerHTML = story(plc ? 'plc.title' : 'cabinet.title');
    $('#cabinet-text').innerHTML = story(plc ? 'plc.text' : 'cabinet.text');
    $('#cabinet-msg').textContent = plc ? '' : cabinetMessage;
    ladderKey = '';
    if (plc) updateLadder();
    else {
      $('#cabinet-drawing').innerHTML = cabinetSvg();
      updateCabinet();
    }
  }

  function openCabinet(tab) {
    closePart();
    cabinetTab = tab;
    cabinetMessage = '';
    renderCabinet();
  }

  function closeCabinet() {
    cabinetTab = null;
    renderCabinet();
  }

  function clickCabinetPart(id) {
    const msg = key => ui('cab.msg.' + key);
    const status = i => state.fault[i] ? ui('cab.tripped') : ui('ok');
    if (id === 'A1') { openCabinet('plc'); return; }
    if (id === 'Q1' || id === 'Q2') {
      const i = Number(id[1]) - 1;
      cabinetMessage = resetTrip(i) ? fillIn(msg('reset'), { n: i + 1 }) : fillIn(msg(id), { s: status(i) });
    } else if (id === 'K1' || id === 'K2') {
      const i = Number(id[1]) - 1;
      cabinetMessage = fillIn(msg(id), { s: state.running[i] ? ui('run') : ui('stop') });
    } else if (id === 'A3') {
      if (!state.comms && !routerBooting) {
        routerBooting = true;
        cabinetMessage = msg('A3boot');
        setTimeout(() => {
          routerBooting = false;
          setComms(true);
          cabinetMessage = msg('A3ok');
          if (cabinetTab === 'cabinet') $('#cabinet-msg').textContent = cabinetMessage;
        }, 3000);
      } else {
        cabinetMessage = routerBooting ? msg('A3boot') : msg('A3ok');
      }
    } else {
      cabinetMessage = msg(id);
    }
    $('#cabinet-msg').textContent = cabinetMessage;
    updateCabinet();
  }

  function setBoth(mode) {
    if (state.mode[0] === mode && state.mode[1] === mode) return;
    state.mode = [mode, mode];
    if (state.comms) Scada.event(mode === 'auto' ? 'auto' : 'off', mode === 'auto' ? 'ok' : 'info');
    renderOperator();
  }

  function updatePanel() {
    $('#btn-auto').setAttribute('aria-pressed', String(state.mode[0] === 'auto' && state.mode[1] === 'auto'));
    $('#btn-off').setAttribute('aria-pressed', String(state.mode[0] === 'off' && state.mode[1] === 'off'));
    const high = state.level >= HIGH_LEVEL;
    $('#level-bar').style.height = `${state.level * 100}%`;
    $('#mark-start').style.bottom = `${state.set.start * 100}%`;
    $('#mark-standby').style.bottom = `${state.set.standby * 100}%`;
    $('#mark-stop').style.bottom = `${state.set.stop * 100}%`;
    $('#level-m').textContent = (state.level * WELL_HEIGHT).toFixed(2);
    $('#flow-in').textContent = Math.round(state.inflow * 1000);
    $('#flow-out').textContent = Math.round(state.outflow * 1000);
    $('#p1-starts').textContent = state.starts[0];
    $('#p2-starts').textContent = state.starts[1];
    [0, 1].forEach(i => {
      const io = $(`#io-p${i + 1}`);
      io.classList.toggle('on', state.running[i]);
      io.classList.toggle('alarm', state.fault[i]);
      $(`#p${i + 1}-role`).textContent = state.fault[i] ? ui('hmi.trip')
        : state.mode[i] !== 'auto' ? ui('op.modes.' + state.mode[i])
        : t(state.first === i ? 'station.duty' : 'station.standby');
    });
    $('#io-lshh').classList.toggle('alarm', high);

    let label = t('station.stateAuto');
    let style = 'on';
    if (high) { label = t('station.stateHigh'); style = 'alarm'; }
    else if (state.fault[0] || state.fault[1]) { label = ui('hmi.trip'); style = 'alarm'; }
    else if (!state.mode.includes('auto')) { label = state.mode.includes('hand') ? ui('hmi.manual') : t('station.stateOff'); style = 'off'; }
    else if (state.rainLeft > 0) label = t('station.stateRain');
    const chip = $('#hmi-state');
    chip.textContent = label;
    chip.className = `chip ${style}`;
  }

  function renderOperator() {
    const box = $('#operator');
    if (!box) return;
    const op = key => ui('op.' + key);
    box.classList.toggle('offline', !state.comms);
    box.innerHTML = `
      ${[0, 1].map(i => `
        <div class="op-pump">
          <span class="op-name">${fillIn(op('pump'), { n: i + 1 })}</span>
          <span class="chip" id="op-state${i}"></span>
          <div class="seg">${['auto', 'hand', 'off'].map(m => `
            <button data-pump="${i}" data-mode="${m}" class="${state.mode[i] === m ? 'on' : ''}" ${state.comms ? '' : 'disabled'}>${op('modes.' + m)}</button>`).join('')}
          </div>
        </div>`).join('')}
      <label class="op-slider"><span>${op('start')}</span><input type="range" min="40" max="80" step="1" data-set="start" value="${Math.round(state.set.start * 100)}" ${state.comms ? '' : 'disabled'}><b id="op-start">${Math.round(state.set.start * 100)} %</b></label>
      <label class="op-slider"><span>${op('stop')}</span><input type="range" min="10" max="35" step="1" data-set="stop" value="${Math.round(state.set.stop * 100)}" ${state.comms ? '' : 'disabled'}><b id="op-stop">${Math.round(state.set.stop * 100)} %</b></label>
      ${state.comms ? '' : `<p class="op-offline">${op('noComms')}</p>`}`;
    updateOperator();
  }

  function updateOperator() {
    [0, 1].forEach(i => {
      const chip = $(`#op-state${i}`);
      if (!chip) return;
      if (!state.comms) { chip.textContent = '—'; chip.className = 'chip off'; return; }
      chip.textContent = state.fault[i] ? ui('trip') : state.running[i] ? ui('run') : ui('stop');
      chip.className = `chip ${state.fault[i] ? 'alarm' : state.running[i] ? 'on' : 'off'}`;
    });
  }

  function setSetpoint(key, percent, final) {
    const v = percent / 100;
    if (key === 'start') {
      state.set.start = Math.max(v, state.set.stop + 0.15);
      state.set.standby = Math.min(0.88, state.set.start + 0.18);
    } else {
      state.set.stop = Math.min(v, state.set.start - 0.15);
    }
    $(`#op-${key}`).textContent = `${Math.round(state.set[key] * 100)} %`;
    if (final) Scada.event('setpoint', 'info', { k: ui('op.' + key), v: Math.round(state.set[key] * 100) });
  }

  let scenario = null;

  const SCENARIOS = {
    rain: {
      start() {
        state.mode[1] = 'off';
        state.level = 0.45;
        state.call = [false, false];
        state.rainLeft = 32;
        state.rainBoost = 0.065;
      },
      checks: [() => state.mode[1] !== 'off', () => state.rainLeft === 0],
      fail: () => state.level >= HIGH_LEVEL,
      status: () => fillIn(ui('sc.storm'), { s: Math.ceil(state.rainLeft) }),
    },
    trip: {
      start() {
        state.level = Math.min(Math.max(state.level, 0.5), 0.7);
        trip(0);
      },
      checks: [() => Scada.unacked() === 0, () => !state.fault[0]],
      wants: () => (state.fault[0] ? 'Q1' : null),
    },
    comms: {
      start() { setComms(false); },
      checks: [() => state.comms, () => Scada.unacked() === 0],
      wants: () => (state.comms ? null : 'A3'),
    },
  };

  function normal() {
    state.mode = ['auto', 'auto'];
    state.fault = [false, false];
    state.rainLeft = 0;
    state.rainBoost = 0.075;
    routerBooting = false;
    if (!state.comms) setComms(true);
  }

  function startScenario(id) {
    normal();
    scenario = { id, status: 'running', done: SCENARIOS[id].checks.map(() => false), time: 0 };
    SCENARIOS[id].start();
    renderOperator();
    renderScenarios();
  }

  function endScenario() {
    normal();
    scenario = null;
    renderOperator();
    renderScenarios();
  }

  function checkScenario(dt) {
    if (!scenario || scenario.status !== 'running') return;
    const def = SCENARIOS[scenario.id];
    scenario.time += dt;
    let changed = false;
    def.checks.forEach((check, i) => {
      if (!scenario.done[i] && scenario.done.slice(0, i).every(Boolean) && check()) {
        scenario.done[i] = true;
        changed = true;
      }
    });
    if (def.fail?.()) {
      scenario.status = 'failed';
      changed = true;
    } else if (scenario.done.every(Boolean)) {
      scenario.status = 'solved';
      changed = true;
    }
    if (changed) renderScenarios();
    else if (def.status) $('#sc-status').textContent = def.status();
  }

  function renderScenarios() {
    const box = $('#scenarios');
    if (!box) return;
    const sc = key => ui('sc.' + key);
    if (!scenario) {
      box.innerHTML = `
        <p class="sc-intro">${sc('intro')}</p>
        <div class="sc-list">${Object.keys(SCENARIOS).map(id => `<button data-scenario="${id}">${sc(id + '.name')}</button>`).join('')}</div>`;
      return;
    }
    const id = scenario.id;
    const def = SCENARIOS[id];
    const tasks = sc(id + '.tasks').map((task, i) => `<li class="${scenario.done[i] ? 'done' : ''}">${task}</li>`).join('');
    let foot = '';
    if (scenario.status === 'running') {
      foot = `<p class="sc-status" id="sc-status">${def.status ? def.status() : ''}</p><button class="sc-ghost" data-sc-end>${sc('abort')}</button>`;
    } else if (scenario.status === 'failed') {
      foot = `<p class="sc-result fail">${sc('failed')}: ${sc(id + '.fail')}</p>
        <button data-scenario="${id}">${sc('again')}</button> <button class="sc-ghost" data-sc-end>${sc('done')}</button>`;
    } else {
      foot = `<p class="sc-result ok">${sc('solved')}</p>
        <div class="sc-note"><b>${sc('fromSite')}</b><p>${story('notes.' + id)}</p></div>
        <button data-sc-end>${sc('done')}</button>`;
    }
    box.innerHTML = `<h5>${sc(id + '.name')}</h5><p class="sc-brief">${sc(id + '.brief')}</p><ol class="sc-tasks">${tasks}</ol>${foot}`;
  }

  let tourStep = 0;

  function renderTour() {
    const steps = story('tour') || [];
    tourStep = clamp(tourStep, 0, Math.max(0, steps.length - 1));
    const step = steps[tourStep] || {};
    $('#tour-label').textContent = `${ui('tour')} · ${tourStep + 1} / ${steps.length}`;
    $('#tour-steps').innerHTML = steps.map((s, i) => `<button data-step="${i}" class="${i === tourStep ? 'on' : ''}${i < tourStep ? ' seen' : ''}">${i + 1}<span>${s.title || ''}</span></button>`).join('');
    $('#tour-title').innerHTML = step.title || '';
    $('#tour-body').innerHTML = step.text || '';
    $('#tour-prev').textContent = ui('prev');
    $('#tour-next').textContent = ui('next');
    $('#tour-prev').disabled = tourStep === 0;
    $('#tour-next').disabled = tourStep >= steps.length - 1;
  }

  function goTour(i, apply = true) {
    tourStep = i;
    renderTour();
    if (!apply) return;
    const focus = (story('tour')[tourStep] || {}).focus || 'site';
    const focused = { pumps: ['pumps', 'valves'], sensors: ['radar', 'float'], cabinet: ['cabinet'], plc: ['cabinet'] }[focus] || [];
    $$('#hotspots .hotspot').forEach(dot => dot.classList.toggle('focus', focused.includes(dot.dataset.part)));
    highlight.cabinet = focus === 'cabinet' || focus === 'plc';
    $('.sec[data-sec="station"] .scada').classList.toggle('glow', focus === 'scada');
    $('#scenarios-box').classList.toggle('glow', focus === 'scenarios');
    closePart();
    if (focus === 'cabinet' || focus === 'plc') openCabinet(focus);
    else closeCabinet();
  }

  function renderAll() {
    $('#plant-title').innerHTML = story('title');
    $('#btn-auto').textContent = ui('hmi.auto');
    $('#btn-off').textContent = ui('hmi.off');
    $('#btn-rain').textContent = ui('hmi.rain');
    $('#plant-intro').innerHTML = story('intro');
    $('#operator-title').textContent = ui('op.title');
    $('#scenarios-title').textContent = ui('sc.title');
    if (canvas) buildHotspots();
    if (openPart) showPart(openPart);
    renderCabinet();
    renderOperator();
    renderScenarios();
    renderTour();
  }

  function init() {
    if (window.THREE) buildScene();

    $('.sec[data-sec="station"]').addEventListener('click', e => {
      const el = e.target;
      const hotspot = el.closest('.hotspot');
      if (hotspot) return showPart(hotspot.dataset.part);
      if (el.closest('[data-close]')) return closePart();
      if (el.closest('#cabinet-close')) return closeCabinet();
      const tab = el.closest('[data-tab]');
      if (tab) return openCabinet(tab.dataset.tab);
      const part = el.closest('#cabinet-drawing .part');
      if (part) return clickCabinetPart(part.dataset.part);
      const mode = el.closest('[data-mode]');
      if (mode) return setMode(Number(mode.dataset.pump), mode.dataset.mode);
      const sc = el.closest('[data-scenario]');
      if (sc) return startScenario(sc.dataset.scenario);
      if (el.closest('[data-sc-end]')) return endScenario();
      const step = el.closest('[data-step]');
      if (step) return goTour(Number(step.dataset.step));
      if (el.closest('#tour-prev')) return goTour(tourStep - 1);
      if (el.closest('#tour-next')) return goTour(tourStep + 1);
      if (el.closest('#btn-auto')) return setBoth('auto');
      if (el.closest('#btn-off')) return setBoth('off');
      if (el.closest('#btn-rain')) { state.rainLeft = Math.max(state.rainLeft, 14); return; }
    });
    $('.sec[data-sec="station"]').addEventListener('input', e => {
      if (e.target.dataset.set) setSetpoint(e.target.dataset.set, Number(e.target.value), false);
    });
    $('.sec[data-sec="station"]').addEventListener('change', e => {
      if (e.target.dataset.set) setSetpoint(e.target.dataset.set, Number(e.target.value), true);
    });

    Nav.register('station', {
      enter() { active = true; },
      leave() { active = false; },
    });
    Site.languageHooks.push(renderAll);

    let last = performance.now();
    let slow = 0;
    const loop = now => {
      const dt = Site.halted ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      simulate(dt);
      report(dt);
      checkScenario(dt);
      if (active) {
        updatePanel();
        if (visuals) animateScene(dt, now / 1000);
        if (openPart) $('#part-live').textContent = liveValue(openPart);
        if (cabinetTab === 'plc') updateLadder();
        slow += dt;
        if (slow > 0.25) {
          slow = 0;
          if (cabinetTab === 'cabinet') updateCabinet();
          updateOperator();
          $$('#hotspots .hotspot').forEach(dot => dot.classList.toggle('attention',
            scenario?.status === 'running' && !!SCENARIOS[scenario.id].wants?.() && dot.dataset.part === 'cabinet' && cabinetTab !== 'cabinet'));
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  return { init, state, ui };
})();

const Scada = (() => {
  const events = [];
  const trend = [];
  const TREND_POINTS = 240;

  const sites = [
    { id: 'PS-02', level: 0.45, pumps: [false, false], rate: 0.018 },
    { id: 'PS-03', level: 0.7, pumps: [true, false], rate: 0.012 },
    { id: 'WTP-01', flow: 118 },
    { id: 'R-01', level: 0.76 },
  ];

  const percent = x => `${Math.round(x * 100)} %`;

  function event(key, kind, values = {}) {
    events.unshift({ time: new Date().toLocaleTimeString('en-GB'), key, kind, values, acked: false });
    if (events.length > 40) events.pop();
    drawEvents();
  }

  function addTrendPoint(level, inflow) {
    trend.push({ level, inflow });
    if (trend.length > TREND_POINTS) trend.shift();
  }

  function drawEvents() {
    $('#event-list').innerHTML = events.map(e => {
      const classes = [e.kind, e.acked ? 'acked' : ''].join(' ');
      const text = t(`scada.ev.${e.key}`) || Station.ui(`ev.${e.key}`);
      return `<li class="${classes}"><span>${escapeHtml(e.time)}</span>${escapeHtml(fillIn(text, e.values))}</li>`;
    }).join('');
    const active = events.filter(e => e.kind === 'alarm' && !e.acked).length;
    const counter = $('#alarm-count');
    counter.textContent = fillIn(t('scada.alarms'), { n: active });
    counter.className = `chip ${active ? 'alarm' : 'off'}`;
  }

  function pumpLamps(pumps) {
    return `<i class="${pumps[0] ? 'on' : ''}"></i><i class="${pumps[1] ? 'on' : ''}"></i>`;
  }

  function drawSites() {
    const s = Station.state;
    const states = t('scada.states');
    const high = s.level >= 0.92;
    const pumping = s.running[0] || s.running[1];

    $('#scada-online').textContent = fillIn(Station.ui('online'), { n: s.comms ? 5 : 4 });
    $('#scada-online').className = `chip ${s.comms ? 'on' : 'alarm'}`;

    let rows = s.comms
      ? `<tr class="live"><td>PS-01</td><td>${percent(s.level)}</td><td class="pumps">${pumpLamps(s.running)}</td><td>OK</td>
        <td><span class="chip ${high ? 'alarm' : s.fault[0] || s.fault[1] ? 'alarm' : pumping ? 'on' : 'off'}">${high ? states.high : s.fault[0] || s.fault[1] ? Station.ui('trip') : pumping ? states.pumping : states.standby}</span></td></tr>`
      : `<tr class="live lost"><td>PS-01</td><td>—</td><td class="pumps">—</td><td class="fail">${Station.ui('commsFail')}</td>
        <td><span class="chip alarm">${Station.ui('noComms')}</span></td></tr>`;

    for (const site of sites) {
      if (site.flow) {
        rows += `<tr><td>${site.id}</td><td>${Math.round(site.flow)} l/s</td><td class="pumps">—</td><td>OK</td><td><span class="chip on">${states.running}</span></td></tr>`;
      } else if (!site.pumps) {
        rows += `<tr><td>${site.id}</td><td>${percent(site.level)}</td><td class="pumps">—</td><td>OK</td><td><span class="chip on">${states.normal}</span></td></tr>`;
      } else {
        const on = site.pumps[0] || site.pumps[1];
        rows += `<tr><td>${site.id}</td><td>${percent(site.level)}</td><td class="pumps">${pumpLamps(site.pumps)}</td><td>OK</td><td><span class="chip ${on ? 'on' : 'off'}">${on ? states.pumping : states.standby}</span></td></tr>`;
      }
    }
    $('#site-rows').innerHTML = rows;
  }

  function simulateSites() {
    for (const site of sites) {
      if (site.flow) {
        site.flow = clamp(site.flow + (Math.random() - 0.5) * 6, 95, 140);
      } else if (!site.pumps) {
        site.level = clamp(site.level + (Math.random() - 0.5) * 0.01, 0.6, 0.9);
      } else {
        const on = site.pumps[0] || site.pumps[1];
        site.level = clamp(site.level + (on ? -site.rate * 1.6 : site.rate) + (Math.random() - 0.5) * 0.01);
        if (!on && site.level >= 0.65) {
          site.pumps[0] = true;
          event('pumpStart', 'info', { s: site.id, n: 1 });
        }
        if (on && site.level <= 0.22) {
          site.pumps = [false, false];
          event('allStop', 'info', { s: site.id });
        }
      }
    }
  }

  function drawTrend() {
    const canvas = $('#trend');
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w) return;
    const ratio = Math.min(devicePixelRatio, 2);
    if (canvas.width !== w * ratio) {
      canvas.width = w * ratio;
      canvas.height = h * ratio;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const left = 36;
    const right = w - 10;
    const top = 10;
    const bottom = h - 22;
    const yOf = v => bottom - (bottom - top) * v;
    const xOf = i => left + (right - left) * (i + TREND_POINTS - trend.length) / (TREND_POINTS - 1);

    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillStyle = '#333';
    ctx.strokeStyle = '#cdd4d8';
    ctx.lineWidth = 1;
    for (const v of [0, 0.25, 0.5, 0.75, 1]) {
      ctx.beginPath();
      ctx.moveTo(left, yOf(v));
      ctx.lineTo(right, yOf(v));
      ctx.stroke();
      ctx.fillText(Math.round(v * 100), 4, yOf(v) + 4);
    }
    ctx.fillText(t('scada.past'), left, h - 5);
    ctx.textAlign = 'right';
    ctx.fillText(t('scada.now'), right, h - 5);
    ctx.textAlign = 'left';

    ctx.setLineDash([6, 4]);
    for (const [v, color] of [[0.92, '#c0262d'], [0.2, '#1f9d4f']]) {
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(left, yOf(v));
      ctx.lineTo(right, yOf(v));
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const plot = (valueOf, color, width) => {
      if (trend.length < 2) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      trend.forEach((point, i) => {
        if (i === 0) ctx.moveTo(xOf(i), yOf(valueOf(point)));
        else ctx.lineTo(xOf(i), yOf(valueOf(point)));
      });
      ctx.stroke();
    };
    plot(p => clamp(p.inflow / 150), '#e08a00', 1.5);
    plot(p => p.level, '#2b7fe0', 2.5);
  }

  function renderStatic() {
    $('#site-columns').innerHTML = t('scada.columns').map(c => `<th>${c}</th>`).join('');
    const colors = ['#2b7fe0', '#e08a00', '#c0262d', '#1f9d4f'];
    $('#trend-legend').innerHTML = t('scada.legend').map((label, i) => `<span style="--c:${colors[i]}">${label}</span>`).join('');
    drawEvents();
    drawSites();
    drawTrend();
  }

  function init() {
    $('#ack-all').addEventListener('click', () => {
      events.forEach(e => { e.acked = true; });
      drawEvents();
    });

    setInterval(() => {
      if (Site.halted) return;
      $('#scada-clock').textContent = new Date().toLocaleTimeString('en-GB');
      simulateSites();
      if (Nav.current === 'station') {
        drawSites();
        drawTrend();
      }
    }, 1000);

    Site.languageHooks.push(renderStatic);
    event('connected', 'ok');
  }

  const unacked = () => events.filter(e => e.kind === 'alarm' && !e.acked).length;

  return { init, event, addTrendPoint, unacked };
})();
