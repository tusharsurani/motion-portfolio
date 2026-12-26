// Photo tunnel: pictures line four walls. Scroll speed or a held press drives the warp.
(() => {
  const { calm, clamp, lerp, damp, $, seed, scene, tex } = Site;
  scene('#tunnel', sec => {
    const T = THREE, stage = $('.stage', sec), S = Site.gl(stage, { alpha: false, env: false }), cam = new T.PerspectiveCamera(70, 1, .1, 90), bg = new T.Color('#141c3a'); S.scene.background = bg; S.scene.fog = new T.Fog(bg, 3.5, 21);
    const mats = Pics.set.map(c => new T.MeshBasicMaterial({ map: tex(c), side: T.DoubleSide })), geo = new T.PlaneGeometry(1, 1), tiles = [], rnd = seed(17), DEPTH = 54, ROWS = 18; let n = 0;
    for (let i = 0; i < ROWS; i++) for (let w = 0; w < 4; w++) for (let k = 0; k < 2; k++) { if (rnd() < .2) { n++; continue; } const m = new T.Mesh(geo, mats[(n++ * 5 + w) % mats.length]); m.userData = { w, k: k ? .5 : -.5, z: -i * DEPTH / ROWS - rnd() * .5, j: (rnd() - .5) * .3 }; S.scene.add(m); tiles.push(m); }
    // streaks of light, only visible at speed
    const SN = 170, sp = new Float32Array(SN * 6), base = Array.from({ length: SN }, () => { const a = rnd() * 6.283, r = 1 + rnd() * 2.4; return [Math.cos(a) * r, Math.sin(a) * r * .75, -rnd() * DEPTH]; }), sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); const sm = new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }), sl = new T.LineSegments(sg, sm); sl.frustumCulled = false; S.scene.add(sl);
    let hold = 0, warp = 0, go = 0, X = 3, Y = 2.1, mx = 0, my = 0, cx = 0, cy = 0; const btn = $('#warp');
    const on = () => hold = 1, off = () => hold = 0;
    stage.addEventListener('pointerdown', on); for (const e of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) stage.addEventListener(e, off); addEventListener('pointerup', off);
    btn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on(); } }); btn.addEventListener('keyup', off); btn.addEventListener('blur', off); btn.addEventListener('contextmenu', e => e.preventDefault());
    stage.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
    return {
      size(w, h) { S.size(w, h); cam.aspect = w / h; const a = clamp(w / h, .5, 1.9); X = 2.15 * Math.sqrt(a) + .25; Y = 2.15 / Math.sqrt(a) + .25; },
      rest() { S.rest(); hold = 0; },
      frame({ dt, vel, t }) {
        warp = damp(warp, clamp(hold + Math.abs(vel) / 3800), hold ? 2.6 : 3.4, dt); const speed = calm ? 0 : (2.6 + warp * warp * 62) * (vel < -60 && !hold ? -1 : 1); go += speed * dt;
        for (const m of tiles) {
          const u = m.userData, z = ((u.z + go) % DEPTH + DEPTH) % DEPTH - DEPTH + 3, side = u.w % 2, len = 2.35 * (1 + warp * .22), L = side ? X : Y;
          if (u.w === 0) { m.position.set(u.k * X, Y, z); m.rotation.set(Math.PI / 2, 0, 0); } else if (u.w === 2) { m.position.set(u.k * X, -Y, z); m.rotation.set(-Math.PI / 2, 0, 0); }
          else { m.position.set(u.w === 1 ? X : -X, u.k * Y, z); m.rotation.set(0, u.w === 1 ? -Math.PI / 2 : Math.PI / 2, 0); }
          side ? m.scale.set(len, Y * .86, 1) : m.scale.set(X * .86, len * .9, 1);
        }
        base.forEach((b, i) => { const z = ((b[2] + go * 1.35) % DEPTH + DEPTH) % DEPTH - DEPTH + 2; sp.set([b[0], b[1], z, b[0], b[1], z - .2 - warp * 9], i * 6); }); sg.attributes.position.needsUpdate = true; sm.opacity = warp * .75;
        cx = damp(cx, mx, 4, dt); cy = damp(cy, my, 4, dt); cam.fov = lerp(72, 116, warp); cam.position.set(cx * .9, -cy * .7, 0); cam.rotation.set(-cy * .16, -cx * .2, Math.sin(t * .25) * .05 + warp * Math.sin(t * 34) * .006); cam.updateProjectionMatrix();
        S.draw(cam);
      }
    };
  }, { still: .5 });
})();
