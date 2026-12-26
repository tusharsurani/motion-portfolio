// Flavor spin: one scroll step spins the bottle a full turn, swaps the label at the back and recolours the page.
(() => {
  const { calm, clamp, lerp, damp, $, scene, tex } = Site, { board, font, fit, wrap } = Pics, A = CONTENT.stacks;
  $('#flavours').innerHTML = A.map(s => `<article><h3>${s.name}</h3><p>${s.items.join(', ')}</p></article>`).join('');
  $('#shelf').innerHTML = A.map((s, i) => `<button type="button" aria-pressed="false" data-i="${i}">${s.name}</button>`).join('');
  const arts = [...$('#flavours').children], btns = [...$('#shelf').children];

  function label(s) {
    const [c, g] = board(2048, 660, s.label); g.fillStyle = s.ink; g.fillRect(0, 0, 2048, 26); g.fillRect(0, 634, 2048, 26); g.textBaseline = 'alphabetic';
    // front, centred on u = .25
    const cx = 512, parts = s.name.split(' '); let px = 200; for (const p of parts) px = Math.min(px, fit(g, p, 560, 200)); g.font = font(px); g.textAlign = 'center';
    const y0 = 330 + px * .3 - (parts.length - 1) * px * .46; parts.forEach((p, i) => g.fillText(p, cx, y0 + i * px * .92));
    g.font = font(38, 700, 'normal'); g.fillText('Tushar Surani', cx, 100); g.fillText(`${s.items.length} ingredients`, cx, 592);
    // back: the ingredients panel
    g.textAlign = 'left'; g.strokeStyle = s.ink; g.lineWidth = 6; g.strokeRect(1230, 80, 610, 500); g.font = font(56); g.fillText('Ingredients', 1262, 160); g.fillRect(1262, 184, 546, 8); g.font = font(42, 600, 'normal'); wrap(g, s.items.join(', '), 540).slice(0, 6).forEach((l, i) => g.fillText(l, 1262, 246 + i * 54));
    return c;
  }

  scene('#stack', sec => {
    const T = THREE, stage = $('.stage', sec), S = Site.gl(stage), cam = new T.PerspectiveCamera(26, 1, .1, 60), b = new T.Group(), tilt = new T.Group(); tilt.add(b); S.scene.add(tilt); S.scene.environmentIntensity = 1;
    const key = new T.DirectionalLight('#fff', 1.7); key.position.set(-4, 6, 6); S.scene.add(key);
    const V = (x, y) => new T.Vector2(x, y), curve = new T.CatmullRomCurve3([[.92, -1.98], [1.02, -1.86], [1.03, -1.5], [1.03, 0], [1.03, .78], [.99, 1.02], [.8, 1.36], [.55, 1.62], [.41, 1.86], [.38, 2.2]].map(p => new T.Vector3(...p, 0)), false, 'centripetal');
    const prof = [V(0, -2), V(.86, -2), ...curve.getPoints(70).map(p => V(p.x, p.y))], body = new T.MeshPhysicalMaterial({ roughness: .16, clearcoat: 1, clearcoatRoughness: .06 }), capM = new T.MeshPhysicalMaterial({ roughness: .35, clearcoat: .5 });
    b.add(new T.Mesh(new T.LatheGeometry(prof, 96), body));
    const ridges = new T.Group(); for (let i = 0; i < 36; i++) { const r = new T.Mesh(new T.CylinderGeometry(.024, .024, .46, 6), capM), a = i / 36 * 6.283; r.position.set(Math.cos(a) * .475, 2.4, Math.sin(a) * .475); ridges.add(r); }
    b.add(new T.Mesh(new T.CylinderGeometry(.47, .47, .5, 60), capM).translateY(2.4), new T.Mesh(new T.CylinderGeometry(.46, .46, .09, 60), capM).translateY(2.09), ridges);
    const labels = A.map(s => tex(label(s))), lm = new T.MeshStandardMaterial({ map: labels[0], roughness: .55 }); const lab = new T.Mesh(new T.CylinderGeometry(1.042, 1.042, 1.98, 96, 1, true), lm); lab.position.y = -.42; b.add(lab);
    const shade = (() => { const [c, g] = board(256, 256), r = g.createRadialGradient(128, 128, 10, 128, 128, 126); r.addColorStop(0, 'rgba(10,14,34,.5)'); r.addColorStop(.55, 'rgba(10,14,34,.22)'); r.addColorStop(1, 'rgba(10,14,34,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new T.Mesh(new T.PlaneGeometry(4.6, 4.6), new T.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); })(); shade.rotation.x = -Math.PI / 2; shade.position.y = -2.02; S.scene.add(shade);

    let cur = -1, shown = -1, rot = 0, v = 0, W, H, small; const cb = new T.Color(A[0].bottle), cc = new T.Color(A[0].cap), tmp = new T.Color();
    const pick = i => { cur = i; const s = A[i]; sec.style.setProperty('--bg', s.bg); sec.style.setProperty('--fg', s.fg); arts.forEach((e, k) => e.classList.toggle('on', k === i)); btns.forEach((e, k) => e.setAttribute('aria-pressed', k === i)); };
    let manual = null;
    btns.forEach((e, i) => e.onclick = () => { if (calm) { manual = i; pick(i); lm.map = labels[i]; shown = i; rot = 0; body.color.set(A[i].bottle); capM.color.set(A[i].cap); S.draw(cam); } else { const r = sec.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (i + .5) / A.length * (r.height - innerHeight), behavior: 'smooth' }); } });
    pick(0); shown = 0; lab.rotation.y = Math.PI / 2 * 0;
    const FRONT = -Math.PI / 2; // brings u = .25 to the camera
    return {
      size(w, h) { W = w; H = h; small = W <= 760; S.size(w, h); cam.aspect = w / h; cam.position.set(0, .7, small ? 20.5 : 14); cam.lookAt(0, .42, 0); cam.setViewOffset(W, H, 0, small ? H * .05 : 0, W, H); cam.updateProjectionMatrix(); },
      rest: S.rest,
      frame({ p, dt, t }) {
        const i = manual ?? Math.min(A.length - 1, Math.floor(p * A.length)); if (i !== cur) pick(i);
        const goal = cur * Math.PI * 2, was = rot;
        if (calm) rot = goal; else for (let k = 0; k < 2; k++) { const h = dt / 2; v += ((goal - rot) * 46 - v * 8.6) * h; rot += v * h; }
        const near = clamp(Math.round(rot / (Math.PI * 2)), 0, A.length - 1); if (near !== shown) { shown = near; lm.map = labels[near]; }
        const k = calm ? 1 : 1 - Math.exp(-7 * dt); cb.lerp(tmp.set(A[cur].bottle), k); cc.lerp(tmp.set(A[cur].cap), k); body.color.copy(cb); capM.color.copy(cc);
        b.rotation.y = FRONT + rot + Math.sin(t * .7) * .1; const sq = clamp(Math.abs(v) * .012, 0, .12); b.scale.set(1 + sq, 1 - sq * .8, 1 + sq); tilt.rotation.z = clamp(-v * .016, -.2, .2) + .05; tilt.position.y = Math.sin(t * 1.3) * .035 + sq;
        S.draw(cam);
      }
    };
  }, { still: .1 });
})();
