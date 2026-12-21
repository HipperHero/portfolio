const Rack = (() => {
  const MODULES = [
    { id: 'about',   kind: 'psu', width: 1.35, plate: 'PS 24V · 10A' },
    { id: 'studies', kind: 'cpu', width: 1.8,  plate: 'CPU' },
    { id: 'work',    kind: 'io',  width: 0.9,  plate: 'DI 16×24VDC' },
    { id: 'skills',  kind: 'io',  width: 0.9,  plate: 'DI 16×24VDC' },
    { id: 'hobbies', kind: 'io',  width: 0.9,  plate: 'DQ 16×24VDC' },
    { id: 'station', kind: 'io',  width: 0.9,  plate: 'AI 8×U/I' },
    { id: 'contact', kind: 'io',  width: 0.9,  plate: 'DQ 16×24VDC' },
  ];

  const MODULE_HEIGHT = 4.2;
  const MODULE_DEPTH = 1.15;
  const FRONT = MODULE_DEPTH / 2;

  let renderer, scene, camera, canvas;
  let rig;
  let frame;
  const modules = [];
  const allLeds = [];
  let cpuDisplay;
  let statusLeds;

  let state = 'intro';
  let openId = null;
  const FULL_WIDTH = ['station'];
  let hoverIndex = -1;
  let onPick = () => {};
  let onLeave = () => {};

  const cameraPos = new THREE.Vector3(0, 0.4, 24);
  const cameraLook = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const tmp = new THREE.Vector3();

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, ...extra });

  function box(w, h, d, material, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    return mesh;
  }

  function roundedBox(w, h, d, radius) {
    const shape = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    shape.moveTo(x + radius, y);
    shape.lineTo(x + w - radius, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + radius);
    shape.lineTo(x + w, y + h - radius);
    shape.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    shape.lineTo(x + radius, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);

    const bevel = Math.min(0.03, d / 4);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: d - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 5,
    });
    geometry.center();
    return geometry;
  }

  function canvasTexture(w, h, paint) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    paint(c.getContext('2d'), w, h);
    const texture = new THREE.CanvasTexture(c);
    texture.anisotropy = 4;
    return texture;
  }

  const glowTexture = canvasTexture(64, 64, ctx => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,.5)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });

  function addLed(parent, color, x, y, w = 0.09, h = 0.06) {
    const material = new THREE.MeshStandardMaterial({ color: 0x0e1410, emissive: color, emissiveIntensity: 0 });
    parent.add(box(w, h, 0.02, material, x, y, FRONT + 0.035));

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    }));
    glow.scale.set(0.38, 0.38, 1);
    glow.position.set(x, y, FRONT + 0.08);
    glow.visible = false;
    parent.add(glow);

    const led = {
      on: false,
      latched: false,
      material,
      glow,
      set(on) {
        this.on = on;
        material.emissiveIntensity = on ? 2.2 : 0;
        glow.visible = on;
      },
      setColor(hex) {
        material.emissive.setHex(hex);
        glow.material.color.setHex(hex);
      },
    };
    allLeds.push(led);
    return led;
  }

  function buildLights() {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const studio = new THREE.Scene();
    const lightPanel = (w, h, x, y, z, color, strength) => {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }),
      );
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      studio.add(panel);
    };
    lightPanel(14, 5, 0, 9, 7, 0xffffff, 2.2);
    lightPanel(6, 8, -10, 1, 5, 0x9fd0ff, 1.2);
    lightPanel(6, 8, 10, 0, 4, 0x3be37f, 0.7);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, 0.04).texture;

    scene.add(new THREE.HemisphereLight(0xe6eeff, 0x0a0d10, 0.45));

    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(5, 7, 10);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.001;
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 });
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x7fb8ff, 0.7);
    rim.position.set(-6, 3, -6);
    scene.add(rim);
  }

  function buildFrame() {
    frame = new THREE.Group();

    const holes = canvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#9aa3a9';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#4a5258';
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          ctx.beginPath();
          ctx.arc(16 + i * 32, 16 + j * 32, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    holes.wrapS = holes.wrapT = THREE.RepeatWrapping;
    holes.repeat.set(24, 16);

    const plate = box(12.4, 7.6, 0.08, new THREE.MeshStandardMaterial({ map: holes, metalness: 0.75, roughness: 0.42, color: 0xb6bdc2 }), 0, 0, -0.78);
    plate.receiveShadow = true;
    frame.add(plate);

    const screwMat = mat(0xd0d6da, { metalness: 0.9, roughness: 0.25 });
    for (const [x, y] of [[-6, 3.6], [6, 3.6], [-6, -3.6], [6, -3.6]]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16), screwMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(x * 0.97, y * 0.97, -0.72);
      frame.add(screw);
    }

    const railMat = new THREE.MeshStandardMaterial({ color: 0xd5dade, metalness: 1, roughness: 0.28 });
    frame.add(box(11.4, 0.36, 0.05, railMat, 0, 0, -0.71));
    frame.add(box(11.4, 0.05, 0.12, railMat, 0, 0.17, -0.66));
    frame.add(box(11.4, 0.05, 0.12, railMat, 0, -0.17, -0.66));

    const ductMat = mat(0x737e85, { roughness: 0.75 });
    const lidMat = mat(0x838e95, { roughness: 0.6 });
    for (const y of [2.75, -2.95]) {
      const duct = new THREE.Group();
      duct.add(box(11.4, 0.6, 0.62, ductMat));
      duct.add(box(11.5, 0.07, 0.7, lidMat, 0, y > 0 ? 0.33 : -0.33, 0));
      for (let x = -5.6; x <= 5.6; x += 0.22) {
        duct.add(box(0.12, 0.2, 0.64, ductMat, x, y > 0 ? -0.4 : 0.4, 0));
      }
      duct.position.set(0, y, -0.42);
      duct.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      frame.add(duct);
    }

    rig.add(frame);
  }

  const M = {};
  function makeModuleMaterials() {
    M.body = new THREE.MeshStandardMaterial({ color: 0x2a2f33, roughness: 0.48, metalness: 0.25 });
    M.face = new THREE.MeshStandardMaterial({ color: 0x353c41, roughness: 0.4, metalness: 0.2 });
    M.cover = new THREE.MeshPhysicalMaterial({
      color: 0x1b2125, transparent: true, opacity: 0.5, roughness: 0.08, metalness: 0,
      clearcoat: 1, clearcoatRoughness: 0.1, depthWrite: false,
    });
    M.connector = mat(0x15181b, { roughness: 0.6 });
    M.screw = mat(0xd0d6da, { metalness: 0.9, roughness: 0.25 });
    M.dark = mat(0x0a0c0d, { roughness: 0.4 });
    M.wires = [0x2f6bff, 0x2f6bff, 0xd6352d, 0xe8e8e8, 0x2f6bff].map(c => mat(c, { roughness: 0.45 }));
  }

  function buildModule(spec, index) {
    const group = new THREE.Group();
    const w = spec.width;
    const H = MODULE_HEIGHT;

    group.add(new THREE.Mesh(roundedBox(w - 0.05, H, MODULE_DEPTH, 0.06), M.body));
    for (let k = 0; k < 6; k++) group.add(box(w - 0.3, 0.025, 0.18, M.connector, 0, H / 2 + 0.002, -0.35 + k * 0.13));

    const face = new THREE.Mesh(roundedBox(w - 0.14, H - 0.3, 0.05, 0.04), M.face);
    face.position.set(0, -0.05, FRONT + 0.005);
    group.add(face);

    const labelTexture = canvasTexture(256, 48, (ctx, cw, ch) => {
      ctx.fillStyle = '#d7dde0';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#1a1f23';
      ctx.font = 'bold 22px monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.plate, 10, 25);
    });
    const label = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.22, (w - 0.22) * 48 / 256), new THREE.MeshStandardMaterial({ map: labelTexture, roughness: 0.6 }));
    label.position.set(0, H / 2 - 0.28, FRONT + 0.055);
    group.add(label);

    const module = { spec, index, group, leds: [], hinge: null, baseX: 0 };

    if (spec.kind === 'io') buildIoFront(module, index);
    if (spec.kind === 'cpu') buildCpuFront(module);
    if (spec.kind === 'psu') buildPsuFront(module);

    const hitBox = box(w, H, MODULE_DEPTH + 0.4, new THREE.MeshBasicMaterial({ visible: false }));
    hitBox.userData.index = index;
    group.add(hitBox);
    module.hitBox = hitBox;

    group.traverse(o => {
      if (o.isMesh && o.material !== M.cover) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return module;
  }

  function buildIoFront(module, index) {
    const { group } = module;
    const w = module.spec.width;
    const H = MODULE_HEIGHT;

    for (let k = 0; k < 16; k++) {
      const x = (k < 8 ? -1 : 1) * w * 0.18;
      const y = H / 2 - 0.62 - (k % 8) * 0.15;
      module.leds.push(addLed(group, 0x3be37f, x, y));
    }
    addLed(group, 0x3be37f, -w * 0.3, H / 2 - 0.5, 0.06, 0.06).set(true);

    const insert = canvasTexture(128, 256, (ctx, cw, ch) => {
      ctx.fillStyle = '#e4e8ea';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#333';
      ctx.font = '15px monospace';
      for (let k = 0; k < 8; k++) ctx.fillText(`.${k}   CH${k}`, 8, 22 + k * 19);
    });
    group.add(box(w - 0.3, 1.1, 0.001, new THREE.MeshStandardMaterial({ map: insert, roughness: 0.7 }), 0, -0.45, FRONT + 0.055));

    const connector = new THREE.Mesh(roundedBox(w - 0.2, 1.45, 0.32, 0.04), M.connector);
    connector.position.set(0, -1.3, FRONT + 0.16);
    group.add(connector);

    const screws = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), M.screw, 20);
    const dummy = new THREE.Object3D();
    for (let k = 0; k < 20; k++) {
      dummy.position.set((k < 10 ? -1 : 1) * w * 0.18, -0.68 - (k % 10) * 0.13, FRONT + 0.33);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      screws.setMatrixAt(k, dummy.matrix);
    }
    group.add(screws);

    for (let k = 0; k < 6; k++) {
      const sx = (k - 2.5) * 0.1;
      const path = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, -1.98, FRONT + 0.2),
        new THREE.Vector3(sx * 1.1, -2.25, FRONT + 0.38),
        new THREE.Vector3(sx * 0.7 + 0.03 * k, -2.55, 0.3),
        new THREE.Vector3(sx * 0.5, -2.75, -0.15),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(path, 20, 0.032, 6, false), M.wires[(k + index) % 5]));
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 8), M.screw);
      ferrule.position.set(sx, -1.98, FRONT + 0.2);
      group.add(ferrule);
    }

    const hinge = new THREE.Group();
    hinge.position.set(0, H / 2 - 0.45, FRONT + 0.09);
    const cover = new THREE.Mesh(roundedBox(w - 0.16, 1.55, 0.035, 0.03), M.cover);
    cover.position.y = -0.775;
    hinge.add(cover);
    group.add(hinge);
    module.hinge = hinge;
  }

  function buildCpuFront(module) {
    const { group } = module;

    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 200;
    cpuDisplay = { canvas: c, ctx: c.getContext('2d'), texture: new THREE.CanvasTexture(c) };

    const bezel = new THREE.Mesh(roundedBox(1.45, 0.94, 0.04, 0.03), mat(0x0b0d0f, { roughness: 0.2 }));
    bezel.position.set(0, 0.95, FRONT + 0.02);
    group.add(bezel);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.84), new THREE.MeshBasicMaterial({ map: cpuDisplay.texture, toneMapped: false }));
    screen.position.set(0, 0.95, FRONT + 0.075);
    group.add(screen);

    statusLeds = {
      run: addLed(group, 0x3be37f, -0.6, 1.68, 0.18, 0.08),
      error: addLed(group, 0xff3d33, -0.35, 1.68, 0.18, 0.08),
      maint: addLed(group, 0xffc21a, -0.1, 1.68, 0.18, 0.08),
    };

    for (let k = 0; k < 4; k++) {
      const key = new THREE.Mesh(roundedBox(0.22, 0.12, 0.05, 0.02), mat(0x5b656c, { roughness: 0.5 }));
      key.position.set(-0.45 + k * 0.3, 0.32, FRONT + 0.04);
      group.add(key);
    }

    for (const k of [0, 1]) {
      group.add(box(0.32, 0.28, 0.06, M.dark, -0.35 + k * 0.5, -0.55, FRONT + 0.04));
      addLed(group, 0x3be37f, -0.47 + k * 0.5, -0.36, 0.05, 0.04).set(true);
      addLed(group, 0xffc21a, -0.23 + k * 0.5, -0.36, 0.05, 0.04).set(k === 0);
    }
    group.add(box(0.5, 0.06, 0.05, M.dark, 0, -1.2, FRONT + 0.04));

    const cable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, -0.62, FRONT + 0.15),
      new THREE.Vector3(-0.35, -1.2, FRONT + 0.6),
      new THREE.Vector3(-0.1, -2.2, FRONT + 0.5),
      new THREE.Vector3(0.2, -2.7, 0.1),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 30, 0.05, 8, false), mat(0x2fae5a, { roughness: 0.4 })));
    group.add(box(0.3, 0.26, 0.32, mat(0x1f8f47, { roughness: 0.3 }), -0.35, -0.58, FRONT + 0.2));
  }

  function buildPsuFront(module) {
    const { group } = module;
    const w = module.spec.width;

    for (let k = 0; k < 11; k++) {
      const vent = new THREE.Mesh(roundedBox(w - 0.5, 0.05, 0.03, 0.02), mat(0x111416));
      vent.position.set(0, 1.2 - k * 0.15, FRONT + 0.03);
      group.add(vent);
    }
    addLed(group, 0x3be37f, -0.35, 1.55, 0.14, 0.07).set(true);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), mat(0x2f6bff));
    pot.rotation.x = Math.PI / 2;
    pot.position.set(0.35, 1.55, FRONT + 0.04);
    group.add(pot);

    const terminals = new THREE.Mesh(roundedBox(w - 0.2, 0.7, 0.3, 0.04), M.connector);
    terminals.position.set(0, -1.45, FRONT + 0.15);
    group.add(terminals);

    for (const [color, x] of [[0xd6352d, -0.3], [0xd6352d, -0.1], [0x2f6bff, 0.1], [0x2f6bff, 0.3]]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10).rotateX(Math.PI / 2), M.screw);
      screw.position.set(x, -1.3, FRONT + 0.31);
      group.add(screw);
      const wire = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, -1.75, FRONT + 0.2),
        new THREE.Vector3(x, -2.2, FRONT + 0.35),
        new THREE.Vector3(x * 0.6, -2.7, 0),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 16, 0.04, 6, false), mat(color, { roughness: 0.45 })));
    }
  }

  function drawCpuDisplay() {
    const { ctx, texture } = cpuDisplay;
    const station = typeof Station !== 'undefined' ? Station.state : null;
    const level = station ? station.level : 0.5;
    const color = Site.halted ? '#ff5a4f' : '#46f08a';

    ctx.fillStyle = Site.halted ? '#2a0b0b' : '#04140c';
    ctx.fillRect(0, 0, 320, 200);
    ctx.fillStyle = color;
    ctx.font = 'bold 46px monospace';
    ctx.fillText(Site.halted ? 'STOP' : 'RUN', 16, 56);
    ctx.font = '19px monospace';
    ctx.fillText(`OB1  ${(3 + Math.random() * 1.5).toFixed(1)} ms`, 16, 92);
    ctx.fillText(`LT1  ${(level * 4.4).toFixed(2)} m`, 16, 120);
    const p1 = station && station.running[0] ? 'RUN' : '---';
    const p2 = station && station.running[1] ? 'RUN' : '---';
    ctx.fillText(`P1 ${p1}  P2 ${p2}`, 16, 148);
    ctx.strokeStyle = color;
    ctx.strokeRect(200, 72, 100, 104);
    ctx.fillRect(202, 74 + 100 * (1 - level), 96, 100 * level);
    texture.needsUpdate = true;
  }

  function updateStatusLeds() {
    statusLeds.run.set(!Site.halted);
    statusLeds.error.set(Site.halted);
    drawCpuDisplay();
  }

  const labels = [];

  function buildLabels() {
    const holder = $('#rack-labels');
    modules.forEach(() => {
      const el = document.createElement('div');
      holder.append(el);
      labels.push(el);
    });
    updateLabelTexts();
    Site.languageHooks.push(updateLabelTexts);
  }

  function updateLabelTexts() {
    modules.forEach((m, i) => {
      const title = t(`modules.${m.spec.id}.title`);
      const short = t(`modules.${m.spec.id}.short`) || title;
      labels[i].innerHTML = `<b><span class="full">${title}</span><span class="short">${short}</span></b><small>${t('nav.slot')} ${i + 1} · ${t(`modules.${m.spec.id}.tag`)}</small>`;
    });
  }

  function placeLabels() {
    modules.forEach((m, i) => {
      const above = i % 2 === 0;
      m.group.localToWorld(tmp.set(0, above ? MODULE_HEIGHT / 2 + 0.25 : -MODULE_HEIGHT / 2 - 0.2, 0.6));
      tmp.project(camera);
      const x = (tmp.x + 1) / 2 * canvas.clientWidth;
      const y = (1 - tmp.y) / 2 * canvas.clientHeight;
      const el = labels[i];
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, ${above ? '-100%' : '0'})`;
      el.style.opacity = state === 'explore' ? 1 : 0;
      el.classList.toggle('hover', i === hoverIndex);
    });
  }

  function freeArea() {
    const panel = $('#panel').getBoundingClientRect();
    const w = innerWidth;
    const h = innerHeight;
    const sideBySide = panel.left > w * 0.15;
    if (sideBySide) {
      const top = 64;
      return { x: panel.left / 2, y: (top + h) / 2, width: panel.left, height: h - top - 22 };
    }
    const top = 64;
    return { x: w / 2, y: (top + panel.top) / 2, width: w, height: panel.top - top };
  }

  function layout(time) {
    const aspect = camera.aspect;
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
    const wide = aspect > 1.15;
    const n = modules.length;
    const pointer = Site.pointer;

    const result = { camera: new THREE.Vector3(), look: new THREE.Vector3(), rig: {}, frame: {}, modules: [] };

    const fit = (needW, needH) => Math.max(needH / 2 / tanHalf, needW / 2 / (tanHalf * aspect));

    if (state === 'intro') {
      const dist = fit(wide ? 12.6 / 0.5 : 12.6, wide ? 9.2 : 9.2 / 0.52);
      const viewW = 2 * dist * tanHalf * aspect;
      const viewH = 2 * dist * tanHalf;
      result.camera.set(0, 0.4, dist);
      result.rig = {
        x: wide ? viewW * 0.23 : 0,
        y: wide ? 0.15 : viewH * 0.23,
        z: 0,
        rx: 0.1 + pointer.y * 0.06,
        ry: -0.45 + pointer.x * 0.12 + (reducedMotion ? 0 : Math.sin(time * 0.4) * 0.03),
      };
    } else {
      const dist = fit(aspect < 1 ? 15.5 : 14, 10.5);
      result.camera.set(0, 0.3, dist);
      result.rig = state === 'explore'
        ? { x: 0, y: -0.2, z: 0, rx: 0.06 + pointer.y * 0.04, ry: -0.1 + pointer.x * 0.08 }
        : { x: 0, y: 0, z: 0, rx: 0, ry: 0 };
    }

    result.frame = state === 'open' ? { y: -22, z: -10 } : { y: 0, z: 0 };

    let focus = null;
    if (state === 'open') {
      const area = freeArea();
      const depth = 2;
      const halfH = (result.camera.z - depth) * tanHalf;
      const halfW = halfH * aspect;
      const ndcX = (area.x / innerWidth) * 2 - 1;
      const ndcY = 1 - (area.y / innerHeight) * 2;
      const worldPerPixel = (halfH * 2) / innerHeight;
      focus = {
        x: ndcX * halfW,
        y: ndcY * halfH + result.camera.y * 0.1,
        z: depth,
        heightBudget: area.height * 0.55 * worldPerPixel,
        widthBudget: area.width * 0.42 * worldPerPixel,
      };
    }

    modules.forEach((m, i) => {
      const center = i - (n - 1) / 2;
      const target = { x: m.baseX, y: 0, z: 0, rx: 0, ry: 0, scale: 1, cover: 0 };

      if (state === 'explore') {
        const hovered = i === hoverIndex;
        target.x = m.baseX + center * 0.75;
        target.z = 0.45 + (hovered ? 0.5 : 0);
        target.ry = -center * 0.05;
        target.scale = hovered ? 1.04 : 1;
        target.cover = 0.35;
      }

      if (state === 'open') {
        if (m.spec.id === openId && !FULL_WIDTH.includes(openId)) {
          const scale = Math.min(focus.heightBudget / MODULE_HEIGHT, focus.widthBudget / (m.spec.width * 1.6), 1.5);
          Object.assign(target, {
            x: focus.x,
            y: focus.y,
            z: focus.z,
            rx: 0.05,
            ry: 0.38 + (reducedMotion ? 0 : Math.sin(time * 0.6) * 0.07),
            scale,
            cover: 1.2,
          });
        } else {
          Object.assign(target, { x: m.baseX * 1.3, y: -18, z: -8, scale: 0.7 });
        }
      }
      result.modules.push(target);
    });

    return result;
  }

  let blinkTimer = 0;
  let displayTimer = 0;

  function update(dt, time) {
    blinkTimer += dt;
    if (blinkTimer > 0.12) {
      blinkTimer = 0;
      for (const m of modules) {
        for (const led of m.leds) {
          if (!led.latched && Math.random() < 0.06) led.set(!led.on);
        }
      }
    }
    syncLatchedLeds();

    displayTimer += dt;
    if (displayTimer > 0.5) {
      displayTimer = 0;
      drawCpuDisplay();
    }
    if (!Site.halted && !reducedMotion) statusLeds.maint.set(Math.sin(time * 3) > 0.7);

    const target = layout(time);
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 5);

    cameraPos.lerp(target.camera, ease);
    camera.position.copy(cameraPos);
    cameraLook.lerp(target.look, ease);
    camera.lookAt(cameraLook);

    rig.position.x += (target.rig.x - rig.position.x) * ease;
    rig.position.y += (target.rig.y - rig.position.y) * ease;
    rig.position.z += (target.rig.z - rig.position.z) * ease;
    rig.rotation.x += (target.rig.rx - rig.rotation.x) * ease;
    rig.rotation.y += (target.rig.ry - rig.rotation.y) * ease;

    frame.position.y += (target.frame.y - frame.position.y) * ease * 0.8;
    frame.position.z += (target.frame.z - frame.position.z) * ease * 0.8;

    modules.forEach((m, i) => {
      const goal = target.modules[i];
      const g = m.group;
      g.position.x += (goal.x - g.position.x) * ease;
      g.position.y += (goal.y - g.position.y) * ease;
      g.position.z += (goal.z - g.position.z) * ease;
      g.rotation.x += (goal.rx - g.rotation.x) * ease;
      g.rotation.y += (goal.ry - g.rotation.y) * ease;
      const s = g.scale.x + (goal.scale - g.scale.x) * ease;
      g.scale.setScalar(s);
      if (m.hinge) m.hinge.rotation.x += (-goal.cover - m.hinge.rotation.x) * ease;
    });

    placeLabels();
    renderer.render(scene, camera);
  }

  function syncLatchedLeds() {
    const skills = modules.find(m => m.spec.id === 'skills');
    skills.leds.slice(0, 16).forEach((led, k) => {
      const latched = Site.latchedSkills.has(k);
      if (latched === led.latched) return;
      led.latched = latched;
      led.setColor(latched ? 0x56b4ff : 0x3be37f);
      led.set(latched || Math.random() < 0.45);
    });
  }

  function moduleUnderPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(modules.map(m => m.hitBox), false)[0];
    return hit ? hit.object.userData.index : -1;
  }

  function bindInput() {
    canvas.addEventListener('pointermove', e => {
      hoverIndex = state === 'explore' ? moduleUnderPointer(e) : -1;
      canvas.style.cursor = state === 'intro' || hoverIndex >= 0 ? 'pointer' : 'default';
    });
    canvas.addEventListener('pointerleave', () => { hoverIndex = -1; });

    canvas.addEventListener('click', e => {
      if (state === 'intro') {
        onPick(null);
        return;
      }
      if (state === 'explore') {
        const index = moduleUnderPointer(e);
        if (index >= 0) onPick(MODULES[index].id);
      }
    });

    let lastWheel = 0;
    addEventListener('wheel', e => {
      if (e.target.closest('.panel') || state === 'open') return;
      const now = performance.now();
      if (now - lastWheel < 650 || Math.abs(e.deltaY) < 12) return;
      lastWheel = now;
      if (e.deltaY > 0 && state === 'intro') onPick(null);
      if (e.deltaY < 0 && state === 'explore') onLeave();
    }, { passive: true });

    let touchY = null;
    addEventListener('touchstart', e => {
      touchY = e.target.closest('.panel') ? null : e.touches[0].clientY;
    }, { passive: true });
    addEventListener('touchend', e => {
      if (touchY === null || state === 'open') return;
      const dy = e.changedTouches[0].clientY - touchY;
      if (dy < -40 && state === 'intro') onPick(null);
      if (dy > 40 && state === 'explore') onLeave();
      touchY = null;
    }, { passive: true });
  }

  function init(handlers) {
    onPick = handlers.onPick;
    onLeave = handlers.onLeave;

    canvas = $('#rack-canvas');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 1, 2, 90);

    rig = new THREE.Group();
    scene.add(rig);

    buildLights();
    buildFrame();
    makeModuleMaterials();

    const totalWidth = MODULES.reduce((sum, m) => sum + m.width, 0);
    let x = -totalWidth / 2;
    MODULES.forEach((spec, i) => {
      const module = buildModule(spec, i);
      module.baseX = x + spec.width / 2;
      module.group.position.x = module.baseX;
      x += spec.width;
      rig.add(module.group);
      modules.push(module);
    });
    modules.forEach(m => m.leds.forEach(led => led.set(Math.random() < 0.45)));
    updateStatusLeds();
    Site.haltHooks.push(updateStatusLeds);

    buildLabels();
    bindInput();

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(canvas);
    resize();

    let last = performance.now();
    const loop = now => {
      const dt = Site.halted ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) update(dt, now / 1000);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  function setState(newState, id = null) {
    state = newState;
    openId = id;
    hoverIndex = -1;
  }

  return { init, setState, MODULES };
})();
