// Blueprint reveal: one 3D classroom rendered twice, as a line drawing and as the finished room.
// The drawing sits on top and the cursor wipes it away.
(() => {
  const { calm, clamp, ease, $, scene, tex } = Site, { C, font, board, pat } = Pics;

  function build() {
    const T = THREE, room = new T.Group(), parts = [];
    const add = (geo, color, x, y, z, o = {}) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: o.rough ?? .75, metalness: 0, map: o.map || null, emissive: o.glow || 0, emissiveIntensity: o.glow ? 1 : 0 })); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; m.castShadow = !o.flat; m.receiveShadow = true; m.userData.plain = o.plain; (o.to || room).add(m); parts.push(m); return m; };
    const box = (w, h, d) => new T.BoxGeometry(w, h, d);
    // shell
    add(box(10, .3, 8), '#e9d9c0', 0, -.15, 0); add(box(10.3, 5, .3), '#ffffff', -.15, 2.2, -4.15); add(box(.3, 5, 8), '#f3f5fb', -5.15, 2.2, 0);
    for (let i = 0; i < 9; i++) add(box(.02, .012, 8), '#d3bd9c', -4 + i, .006, 0, { flat: true, plain: true });
    // smart board showing the timetable
    add(box(5, 2.5, .14), C.navy, .5, 2.75, -3.93);
    add(new T.PlaneGeometry(4.7, 2.2), '#ffffff', .5, 2.75, -3.85, { map: tex(pat.timetable('#ffffff', [C.red, C.gold, C.cobalt, C.sky], 1024, 480)), rough: 1, flat: true });
    add(box(2.2, .16, .3), '#dfe4f2', .5, 1.35, -3.85);
    // clock, door, windows
    const cl = add(new T.CylinderGeometry(.38, .38, .1, 28), C.gold, 4.1, 3.7, -3.94, { rx: Math.PI / 2 }); add(box(.05, .24, .03), C.navy, 4.1, 3.8, -3.87, { flat: true }); add(box(.17, .05, .03), C.red, 4.17, 3.7, -3.87, { flat: true });
    add(box(1.2, 2.9, .1), C.cobalt, 4.05, 1.45, -3.96); add(new T.SphereGeometry(.07, 12, 8), C.gold, 3.6, 1.45, -3.86);
    for (const z of [-2.1, .9]) { add(box(.12, 2.2, 2.3), '#ffffff', -4.97, 2.7, z); add(box(.06, 1.9, .95), C.sky, -4.9, 2.7, z - .53, { glow: '#4d7fa6' }); add(box(.06, 1.9, .95), C.sky, -4.9, 2.7, z + .53, { glow: '#4d7fa6' }); }
    // teacher's desk and laptop
    add(box(2.2, .1, .95), '#c98d4e', -2.7, .92, -2.5); add(box(.1, .9, .8), '#a8713a', -3.7, .45, -2.5); add(box(.1, .9, .8), '#a8713a', -1.7, .45, -2.5);
    add(box(.7, .03, .45), '#c9cfdd', -2.7, .99, -2.45); add(box(.7, .45, .03), C.navy, -2.7, 1.22, -2.22, { rx: .22 });
    // twelve desks, twelve chairs
    const top = new T.BoxGeometry(1.35, .09, .72), leg = new T.CylinderGeometry(.035, .035, .74, 8), seat = box(.6, .08, .55), back = box(.6, .55, .07), low = new T.CylinderGeometry(.03, .03, .44, 8);
    const cols = [C.red, C.gold, C.cobalt];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const g = new T.Group(); g.position.set(-3 + c * 2.15, 0, -.75 + r * 1.75); room.add(g);
      add(top, '#e2ac6c', 0, .78, 0, { to: g }); for (const [x, z] of [[-.6, -.28], [.6, -.28], [-.6, .28], [.6, .28]]) add(leg, '#3a4262', x, .37, z, { to: g });
      const col = cols[(r + c) % 3]; add(seat, col, 0, .47, .72, { to: g }); add(back, col, 0, .86, .98, { to: g }); for (const [x, z] of [[-.24, .5], [.24, .5], [-.24, .94], [.24, .94]]) add(low, '#3a4262', x, .22, z, { to: g });
      if ((r * 4 + c) % 5 === 1) add(box(.34, .04, .46), '#ffffff', -.2, .85, 0, { to: g, ry: .25 }); if ((r * 4 + c) % 4 === 2) add(box(.3, .07, .4), C.plum, .3, .86, .05, { to: g, ry: -.3 });
    }
    // plant
    add(new T.CylinderGeometry(.3, .22, .5, 18), C.red, -4.45, .25, 3.3); for (let i = 0; i < 7; i++) { const l = add(new T.SphereGeometry(.3, 12, 8), i % 2 ? '#2f8a4e' : '#1f6f3d', -4.45 + Math.cos(i * .9) * .2, .8 + i * .1, 3.3 + Math.sin(i * .9) * .2); l.scale.set(.45, 1.25, .45); l.rotation.set(Math.sin(i * .9) * .7, 0, -Math.cos(i * .9) * .7); }
    return { room, parts };
  }

  scene('#blueprint', sec => {
    const fin = $('#room'), plan = $('#plan'), fg = fin.getContext('2d'), pg = plan.getContext('2d');
    const T = THREE, { room, parts } = build(), S = Site.gl(sec, { env: true }), cv = S.r.domElement; cv.remove();
    S.r.shadowMap.enabled = true; S.r.shadowMap.type = T.PCFShadowMap; S.scene.add(room); S.scene.environmentIntensity = .55;
    const sun = new T.DirectionalLight('#fff1d8', 2.6); sun.position.set(6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); S.scene.add(sun);
    const cam = new T.PerspectiveCamera(20, 1, 1, 100), lines = new T.Group(); lines.visible = false; S.scene.add(lines);
    const paper = new T.MeshBasicMaterial({ color: C.cobalt, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), ink = new T.LineBasicMaterial({ color: '#ffffff' }), thin = new T.LineBasicMaterial({ color: '#8fb0ff' });
    room.updateMatrixWorld(true);
    for (const m of parts) { const l = new T.LineSegments(new T.EdgesGeometry(m.geometry, 28), m.userData.plain ? thin : ink); l.applyMatrix4(m.matrixWorld); lines.add(l); }

    let W, H, D, sheet, seenCells, cells, gone = 0, clearing = 0, cx, cy, demo = 0, last = null, touched = false;
    const at = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };

    function size(w, h) {
      W = w; H = h; D = Math.min(devicePixelRatio, 2); for (const c of [fin, plan]) { c.width = W * D; c.height = H * D; }
      const small = W <= 760, a = W / H; cam.aspect = a; cam.position.set(19, 15, 23); cam.lookAt(0, 1.4, 0);
      cam.fov = small ? Math.min(62, 2 * Math.atan(Math.tan(.245) / a) * 57.3) : Math.max(21, 25.5 * 1.55 / a); small ? cam.setViewOffset(W, H, 0, -H * .17, W, H) : cam.setViewOffset(W, H, -W * .17, -H * .02, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      S.size(W, H); S.r.setPixelRatio(D);
      // finished room
      lines.visible = false; S.scene.overrideMaterial = null; S.r.setClearColor(C.red, 1); S.draw(cam); fg.drawImage(cv, 0, 0, fin.width, fin.height);
      // drawing of the same room: paper-coloured faces hide the lines behind them
      lines.visible = true; const mats = parts.map(m => m.material); parts.forEach(m => m.material = paper); S.r.setClearColor(C.cobalt, 1); S.draw(cam);
      sheet = document.createElement('canvas'); sheet.width = plan.width; sheet.height = plan.height; const g = sheet.getContext('2d'); g.drawImage(cv, 0, 0, sheet.width, sheet.height);
      parts.forEach((m, i) => m.material = mats[i]); S.rest(); g.scale(D, D); annotate(g, small); reset();
    }
    function annotate(g, small) {
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,255,255,.075)'; g.lineWidth = 1; g.beginPath(); for (let x = .5; x < W; x += 28) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = .5; y < H; y += 28) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); g.globalCompositeOperation = 'source-over';
      g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 1.5; g.font = font(small ? 14 : 17, 600, 'normal');
      const dim = (a, b, dx, dy, text) => { const [x1, y1] = at(...a), [x2, y2] = at(...b); g.beginPath(); g.moveTo(x1 + dx * .2, y1 + dy * .2); g.lineTo(x1 + dx * 1.15, y1 + dy * 1.15); g.moveTo(x2 + dx * .2, y2 + dy * .2); g.lineTo(x2 + dx * 1.15, y2 + dy * 1.15); g.moveTo(x1 + dx, y1 + dy); g.lineTo(x2 + dx, y2 + dy); g.stroke(); const r = Math.atan2(y2 - y1, x2 - x1); g.save(); g.translate((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy); g.rotate(r); const w = g.measureText(text).width; g.fillStyle = C.cobalt; g.fillRect(-w / 2 - 8, -12, w + 16, 24); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2); g.restore(); };
      const k = small ? 20 : 34; dim([-5, -.3, 4], [5, -.3, 4], -k * .35, k, 'Four desks across'); dim([5, -.3, 4], [5, -.3, -4], k * .8, k * .75, 'Three rows');
      if (!small) { const tag = (p, dx, dy, text) => { const [x, y] = at(...p); g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.lineTo(x + dx + Math.sign(dx) * 14, y + dy); g.stroke(); g.textAlign = dx > 0 ? 'left' : 'right'; g.textBaseline = 'middle'; g.fillText(text, x + dx + Math.sign(dx) * 21, y + dy + 2); }; tag([1.6, 4, -3.85], -34, -64, 'Timetable board'); tag([4.05, 2.95, -3.9], -26, -118, 'Door'); tag([-4.9, 3.75, -2.1], -40, -52, 'Windows'); }
    }
    function reset() { pg.setTransform(1, 0, 0, 1, 0, 0); pg.globalCompositeOperation = 'source-over'; pg.clearRect(0, 0, plan.width, plan.height); pg.drawImage(sheet, 0, 0); pg.setTransform(D, 0, 0, D, 0, 0); cells = new Uint8Array(24 * 14); seenCells = 0; gone = 0; clearing = 0; last = null; }
    function wipe(x, y) {
      if (gone || !W) return; const R = Math.max(52, Math.min(W, H) * .1); last ||= [x - .1, y];
      pg.globalCompositeOperation = 'destination-out'; pg.lineCap = pg.lineJoin = 'round';
      for (const [k, a] of [[2.3, .12], [2.12, .3], [1.9, 1]]) { pg.lineWidth = R * k; pg.strokeStyle = `rgba(0,0,0,${a})`; pg.beginPath(); pg.moveTo(...last); pg.lineTo(x, y); pg.stroke(); }
      last = [x, y]; const n = R / W * 24 * .8, q = R / H * 14 * .8, gx = x / W * 24, gy = y / H * 14;
      for (let i = Math.max(0, Math.ceil(gx - n)); i < Math.min(24, gx + n); i++) for (let j = Math.max(0, Math.ceil(gy - q)); j < Math.min(14, gy + q); j++) if (!cells[j * 24 + i]) { cells[j * 24 + i] = 1; seenCells++; }
      if (seenCells > 24 * 14 * .62) finish(x, y);
    }
    function finish(x = W * .65, y = H * .5) { if (gone) return; gone = 1; clearing = .001; cx = x; cy = y; if (calm) pg.clearRect(0, 0, W, H); }
    const pos = e => { const r = sec.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    sec.addEventListener('pointermove', e => { touched = true; demo = 9; wipe(...pos(e)); });
    sec.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; last = null; touched = true; demo = 9; wipe(...pos(e)); });
    sec.addEventListener('pointerleave', () => last = null); sec.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') last = null; });
    $('#wipe').onclick = () => finish(); $('#redraw').onclick = () => { reset(); demo = 9; };

    return {
      size, busy: () => clearing > 0 && clearing < 1,
      frame({ dt, p }) {
        // a first swipe, so nobody has to guess
        if (!calm && !touched && p > .36 && demo < 1) { demo = Math.min(1, demo + dt / 1.7); const e = ease(demo); wipe(W * (W <= 760 ? .12 + e * .76 : .47 + e * .4), H * (W <= 760 ? .7 : .6) - Math.sin(e * Math.PI * 2) * H * .13); if (demo >= 1) last = null; }
        if (clearing > 0 && clearing < 1) { clearing = Math.min(1, clearing + dt / .8); pg.globalCompositeOperation = 'destination-out'; pg.fillStyle = '#000'; pg.beginPath(); pg.arc(cx, cy, Math.hypot(W, H) * ease(clearing), 0, 7); pg.fill(); }
      }
    };
  }, { margin: 60 });
})();
