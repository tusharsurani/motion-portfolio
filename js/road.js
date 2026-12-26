// Page road: a normal white page tips over, lies flat and becomes a road you drive into the sunset.
(() => {
  const { calm, clamp, lerp, span, ease, damp, $, seed, scene, tex } = Site, { C, font, board, wrap, fit } = Pics, A = CONTENT.road;
  $('#roadlist').innerHTML = A.map(r => `<li><b>${r.when}</b> ${r.what}. ${r.more}.</li>`).join('');

  scene('#road', sec => {
    const T = THREE, stage = $('.stage', sec), S = Site.gl(stage, { alpha: false }), cam = new T.PerspectiveCamera(52, 1, .1, 400), rnd = seed(41); S.scene.environmentIntensity = .5;
    const hz = new T.Color(), day = { top: '#8fc4ee', mid: '#cfe6f7', low: '#ffffff', tint: '#ffffff', land: '#e8c98a' }, dusk = { top: '#4a2468', mid: '#e23d2e', low: '#ffb23e', tint: '#ffd9b0', land: '#7a2b4a' }, col = (a, b, t, o) => o.set(a).lerp(col.t.set(b), t); col.t = new T.Color(); S.scene.fog = new T.Fog('#fff', 26, 120);
    // sky with one big sun
    const sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color() }, mid: { value: new T.Color() }, low: { value: new T.Color() }, sy: { value: .2 }, k: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top, mid, low; uniform float sy, k; void main(){ vec3 n = normalize(d); vec3 c = mix(low, mid, smoothstep(0., .2, n.y)); c = mix(c, top, smoothstep(.14, .62, n.y)); float a = distance(n, normalize(vec3(0., sy, -1.))); c = mix(c, vec3(1., .74, .34), exp(-a * 5.5) * .75 * k); c = mix(c, vec3(1., .93, .7), smoothstep(.142, .138, a) * k); gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}` });
    const dome = new T.Mesh(new T.SphereGeometry(200, 40, 24), sky); S.scene.add(dome);
    const landM = new T.MeshBasicMaterial(), land = new T.Mesh(new T.PlaneGeometry(600, 600), landM); land.rotation.x = -Math.PI / 2; land.position.y = -.12; S.scene.add(land);
    // far hills
    const hillM = [new T.MeshBasicMaterial({ fog: false }), new T.MeshBasicMaterial({ fog: false })], hills = new T.Group(); S.scene.add(hills);
    [[-150, 9, 0], [-128, 5.5, 1]].forEach(([z, amp, k]) => { const s = new T.Shape(); s.moveTo(-220, -4); for (let x = -220; x <= 220; x += 4) s.lineTo(x, amp * (.32 + .3 * Math.sin(x * .031 + k * 2) + .22 * Math.sin(x * .077 + k) + .1 * Math.sin(x * .19)) * clamp(Math.abs(x) / 46, .25, 1)); s.lineTo(220, -4); const m = new T.Mesh(new T.ShapeGeometry(s), hillM[k]); m.position.z = z; hills.add(m); });
    // palms along the road
    const palm = (() => { const [c, g] = board(256, 512); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.moveTo(120, 512); g.quadraticCurveTo(108, 300, 134, 132); g.stroke(); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.04 + i / 8 * .92), l = 98 + (i % 2) * 14, ex = 134 + Math.cos(a) * l, ey = 132 + Math.sin(a) * l * .62 + 52; g.beginPath(); g.moveTo(134, 126); g.quadraticCurveTo(134 + Math.cos(a) * l * .62, 126 + Math.sin(a) * l * 1.02 - 16, ex, ey); g.quadraticCurveTo(134 + Math.cos(a) * l * .5, 126 + Math.sin(a) * l * .66 + 6, 134, 138); g.fill(); } return tex(c); })();
    const palmM = new T.MeshBasicMaterial({ map: palm, alphaTest: .4, side: T.DoubleSide }), palms = Array.from({ length: 34 }, (_, i) => { const h = 5.5 + rnd() * 3.5, m = new T.Mesh(new T.PlaneGeometry(h / 2, h), palmM); m.userData = { s: i % 2 ? 1 : -1, o: 1.6 + rnd() * 9, z: -6 - i * 5.4 - rnd() * 3 }; m.position.y = h / 2 - .15; S.scene.add(m); return m; });
    // kites, because it is Gujarat
    const ks = new T.Shape(); ks.moveTo(0, .62); ks.lineTo(.5, .08); ks.lineTo(0, -.62); ks.lineTo(-.5, .08); const kg = new T.ShapeGeometry(ks), kc = [C.red, C.white, C.cobalt, C.gold, C.plum], kites = Array.from({ length: 15 }, (_, i) => { const m = new T.Mesh(kg, new T.MeshBasicMaterial({ color: kc[i % 5], side: T.DoubleSide, fog: false })); m.add(new T.Line(new T.BufferGeometry().setFromPoints([0, 1, 2, 3, 4].map(k => new T.Vector3(Math.sin(k * 1.3) * .16, -.62 - k * .42, 0))), new T.LineBasicMaterial({ color: kc[i % 5], fog: false }))); m.userData = { x: (rnd() - .5) * 46, y: 8 + rnd() * 12, z: -26 - rnd() * 30, a: rnd() * 6 }; m.scale.setScalar(1 + rnd() * .8); S.scene.add(m); return m; });

    // auto-rickshaw, seen from behind
    const car = new T.Group(), M = (c, r = .35) => new T.MeshStandardMaterial({ color: c, roughness: r }), P = (geo, m, x, y, z, to = car) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; }, RB = (w, h, d, r = .08) => new T.RoundedBoxGeometry(w, h, d, 4, r), green = M('#1f7a4a'), yellow = M('#f8b81f'), dark = M('#1b1d28', .6), glass = M('#33406b', .1), lamp = new T.MeshBasicMaterial({ color: '#ff3b2a' });
    P(RB(1.34, .56, 1.75, .14), green, 0, .62, .1); P(RB(1.0, .5, .7, .18), green, 0, .62, -.98); P(RB(1.36, .16, 2.0, .07), yellow, 0, .93, -.02);
    P(RB(1.3, .8, .1, .05), yellow, 0, 1.36, .88); P(RB(.86, .36, .06, .05), glass, 0, 1.45, .925); P(RB(1.36, .2, 2.05, .09), yellow, 0, 1.82, -.05); P(RB(1.2, .1, 1.8, .05), yellow, 0, 1.94, -.05);
    for (const s of [-1, 1]) { P(RB(.07, .86, .07, .02), dark, s * .62, 1.38, -.86); P(RB(.17, .15, .05, .03), lamp, s * .52, .72, .985); P(RB(.13, .1, .05, .02), new T.MeshBasicMaterial({ color: '#ffb03a' }), s * .52, .56, .985); P(RB(.04, .2, .26, .02), dark, s * .8, 1.2, -.8); }
    P(RB(.74, .62, .1, .05), M('#7a2f22', .8), 0, 1.16, .5); P(new T.SphereGeometry(.17, 20, 16), M('#3a2a22', .8), 0, 1.5, -.5); P(RB(.46, .5, .26, .1), M('#c9b48a', .8), 0, 1.12, -.5);
    const plate = (() => { const [c, g] = board(256, 72, '#f8d34a'); g.fillStyle = '#141c3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(44, 800, 'normal'); g.fillText('GJ 05 TS', 128, 40); return tex(c); })(); P(new T.PlaneGeometry(.5, .14), new T.MeshBasicMaterial({ map: plate }), 0, .5, .985);
    P(RB(1.2, .08, .1, .03), dark, 0, .36, .98); const wg = new T.CylinderGeometry(.27, .27, .15, 28); wg.rotateZ(Math.PI / 2); const hub = new T.CylinderGeometry(.11, .11, .17, 6); hub.rotateZ(Math.PI / 2); const wheels = [[-.6, .55], [.6, .55], [0, -1.15]].map(([x, z]) => { const w = P(wg, dark, x, .27, z); w.add(new T.Mesh(hub, yellow)); return w; });
    const sh = (() => { const [c, g] = board(128, 128), r = g.createRadialGradient(64, 64, 8, 64, 64, 62); r.addColorStop(0, 'rgba(20,16,50,.55)'); r.addColorStop(.6, 'rgba(20,16,50,.3)'); r.addColorStop(1, 'rgba(20,16,50,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.Mesh(new T.PlaneGeometry(2.5, 3.6), new T.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); })(); sh.rotation.x = -Math.PI / 2; sh.position.set(0, .03, .1); car.add(sh); S.scene.add(car);
    const sun = new T.DirectionalLight('#ffd0a0', 1.6); sun.position.set(-3, 5, 7); S.scene.add(sun);

    // the page itself, painted in sections; far ones are stretched like real road lettering
    const page = new T.Group(), pageM = []; S.scene.add(page); let PW = 12, H0 = 8, SEG = 19, LEN = 0, W, H, small, key = '';
    function paint() {
      const k = Math.round(W / 40) + ':' + Math.round(H / 40); if (k === key) return; key = k;
      for (const m of [...page.children]) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); page.remove(m); } pageM.length = 0;
      small = W <= 760; PW = small ? 5.6 : 11; H0 = PW * H / W; SEG = small ? 15 : 19; let y = 0;
      const strip = (c, h) => { const t = tex(c); t.anisotropy = S.r.capabilities.getMaxAnisotropy(); const mt = new T.MeshBasicMaterial({ map: t }), m = new T.Mesh(new T.PlaneGeometry(PW, h), mt); m.position.y = y + h / 2; y += h; page.add(m); pageM.push(mt); };
      const lines = (g, w, h, a = 0) => { g.fillStyle = C.navy; g.fillRect(w * .035, 0, w * .008, h); g.fillRect(w * .957, 0, w * .008, h); };
      { // the first section looks like any other part of the site
        const w = Math.min(2048, W * 2), h = Math.round(w * H / W), [c, g] = board(w, h, '#fff'), s = w / W, gut = Math.max(W * .05, 18) * s, px = Math.max(32, Math.min(52, W * .041)) * s; g.fillStyle = C.navy; g.textBaseline = 'alphabetic'; g.font = font(px); g.letterSpacing = -px * .022 + 'px'; const x = small ? gut + 10 * s : W * .09 * s; let ty = Math.max(96, H * .2) * s + px * .8; g.fillText('The road so far', x, ty);
        g.letterSpacing = '0px'; g.font = font((small ? 16 : 19) * s, 450, 'normal'); wrap(g, 'This page is about to fall over. Keep scrolling and drive it, from my first year of college to graduation.', Math.min(W * .8, 470) * s).forEach((l, i) => g.fillText(l, x, ty + (40 + i * 28) * s));
        A.forEach((r, i) => { const yy = ty + ((small ? 150 : 158) + i * Math.min(58, H * .068)) * s; g.fillRect(x, yy, w - 2 * x, 2 * s); g.font = font((small ? 16 : 20) * s, 750, 'normal'); g.fillText(r.when, x, yy + 32 * s); g.font = font((small ? 16 : 20) * s, 500, 'normal'); g.fillText(r.what, x + (small ? 84 : 190) * s, yy + 32 * s); });
        lines(g, w, h); strip(c, H0);
      }
      const dash = (g, w, y0, y1) => { g.fillStyle = C.red; for (let q = y0; q < y1; q += 150) g.fillRect(w / 2 - w * .008, q, w * .016, 84); };
      { const [c, g] = board(1024, 640, '#fff'); lines(g, 1024, 640); dash(g, 1024, 30, 620); strip(c, SEG * .55); }
      A.forEach(r => { const w = small ? 1024 : 1536, h = small ? 1280 : 1180, [c, g] = board(w, h, '#fff'); lines(g, w, h); g.fillStyle = C.navy; g.textAlign = 'center'; const max = w * .55, mx = w * .635; let px = fit(g, r.when, max, small ? 330 : 430); g.fillText(r.when, mx, 40 + px * .74); let yy = 40 + px * .74 + 40; g.font = font(small ? 92 : 104, 750, 'normal'); const ls = wrap(g, r.what, max); ls.forEach((l, i) => g.fillText(l, mx, yy + 80 + i * 104)); yy += 80 + (ls.length - 1) * 104; g.font = font(small ? 56 : 62, 500, 'normal'); wrap(g, r.more, max).forEach((l, i) => g.fillText(l, mx, yy + 88 + i * 66)); dash(g, w, h - 330, h - 60); strip(c, SEG); });
      { const [c, g] = board(1024, 2048, '#fff'); lines(g, 1024, 2048); dash(g, 1024, 30, 2000); strip(c, SEG * 5); } LEN = H0 + SEG * (A.length + .55);
    }
    let sx = 0, steer = 0, prev = 0; stage.addEventListener('pointermove', e => steer = e.clientX / innerWidth - .5);
    const a = new T.Vector3(), b = new T.Vector3(), la = new T.Vector3(), lb = new T.Vector3();
    return {
      size(w, h) { W = w; H = h; S.size(w, h); cam.aspect = w / h; cam.fov = small ? 58 : 52; paint(); cam.fov = small ? 60 : 52; cam.updateProjectionMatrix(); },
      rest: S.rest,
      frame({ p, dt, t }) {
        const fall = span(p, .05, .23), f = fall * fall * (2.2 - 1.2 * fall), bump = Math.sin(clamp((p - .23) / .05) * Math.PI) * .12, q = span(p, .16, 1), dq = ease(q) * .35 + q * .65, z = -dq * (LEN - 6), k = ease(span(p, .1, .78));
        page.rotation.x = -Math.PI / 2 * clamp(f); const D = H0 / 2 / Math.tan(cam.fov * Math.PI / 360) * .985;
        a.set(0, H0 / 2, D); la.set(0, H0 / 2, 0); const camH = small ? 4.3 : 3.1; b.set(sx * .55, camH + bump, z + (small ? 9.5 : 7.4)); lb.set(sx * .8, small ? 1.9 : 1.65, z - 9); const c = ease(span(p, .07, .27)); cam.position.lerpVectors(a, b, c); la.lerp(lb, c); cam.lookAt(la);
        sx = damp(sx, calm ? 0 : clamp(steer * PW * .62, -PW * .3, PW * .3), 3, dt); const lane = small ? -1.22 : -2.9; car.visible = p > .17; car.position.set(sx * .55 + lane, Math.abs(Math.sin(t * 17)) * .018, z + lerp(11, small ? 1.2 : 0, ease(span(p, .18, .32)))); car.rotation.y = -(steer * PW * .62 - sx) * .05 * (calm ? 0 : 1); car.rotation.z = Math.sin(t * 13) * .008; car.scale.setScalar(small ? .72 : 1); const roll = (car.position.z - prev) / .27; prev = car.position.z; wheels.forEach(w => w.rotation.x += roll);
        const u = sky.uniforms; col(day.top, dusk.top, k, u.top.value); col(day.mid, dusk.mid, k, u.mid.value); col(day.low, dusk.low, k, u.low.value); u.sy.value = lerp(.46, .1, ease(span(p, .1, .97))); u.k.value = lerp(.35, 1, k);
        col(day.low, dusk.low, k, S.scene.fog.color); col(day.land, dusk.land, k, landM.color); col('#ffffff', dusk.tint, k, hz); pageM.forEach(m => m.color.copy(hz)); col('#b9d3e6', '#c93a4a', k, hillM[0].color); col('#8fb3cf', '#7d2352', k, hillM[1].color); col('#3f6a52', '#3a1640', k, palmM.color); sun.color.set('#ffffff').lerp(col.t.set('#ff9a5a'), k);
        dome.position.copy(cam.position); land.position.z = cam.position.z; hills.position.z = cam.position.z; hills.position.y = cam.position.y * .4;
        for (const m of palms) { const g = m.userData; let d = g.z; while (d > cam.position.z + 4) d -= 184; m.position.x = g.s * (PW / 2 + g.o); m.position.z = d; m.visible = p > .1; }
        kites.forEach(m => { const g = m.userData; m.position.set(cam.position.x + g.x + Math.sin(t * .5 + g.a) * 1.6, g.y + Math.sin(t * .9 + g.a) * .8, cam.position.z + g.z); m.rotation.set(-.2, Math.sin(t + g.a) * .5, Math.sin(t * 1.4 + g.a) * .32); });
        S.draw(cam);
      }
    };
  }, { still: .4 });
})();
