// Exploded view: the scheduling engine as an object. Scroll pulls the four layers apart, a spring snaps them back.
(() => {
  const { calm, clamp, lerp, span, ease, $, el, seed, scene, tex } = Site, { C, pat } = Pics;
  const list = $('#layers'); list.innerHTML = CONTENT.layers.map(l => `<li><b>${l.name}</b><span>${l.text}</span></li>`).join('');

  scene('#engine', sec => {
    const T = THREE, stage = $('.stage', sec), S = Site.gl(stage), cam = new T.PerspectiveCamera(24, 1, 1, 100), all = new T.Group(); S.scene.add(all); S.scene.environmentIntensity = .5;
    S.r.shadowMap.enabled = true; S.r.shadowMap.type = T.PCFShadowMap;
    const sun = new T.DirectionalLight('#fff', 2.1); sun.position.set(-5, 11, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -.001; Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); S.scene.add(sun);
    const mat = (color, rough = .38) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: .02 });
    const put = (to, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
    const slab = (to, color, h = .24) => put(to, new T.RoundedBoxGeometry(4, h, 4, 5, .11), mat(color), 0, 0, 0);
    const L = [0, 1, 2, 3].map(() => { const g = new T.Group(); all.add(g); return g; }), rnd = seed(11);
    // 3 constraints: pegs in three families
    slab(L[3], C.navy, .3); [[C.red, 0], [C.gold, 1], [C.sky, 2]].forEach(([c, k]) => { const m = mat(c, .3); for (let i = 0; i < 4; i++) { const x = -1.3 + k * 1.3, z = -1.35 + i * .9; k == 0 ? put(L[3], new T.CylinderGeometry(.27, .27, .42, 28), m, x, .34, z) : k == 1 ? put(L[3], new T.RoundedBoxGeometry(.52, .42, .52, 3, .06), m, x, .34, z) : put(L[3], new T.CylinderGeometry(.33, .33, .42, 6), m, x, .34, z); } });
    // 2 genetic algorithm: a population of bars, always evolving
    slab(L[2], C.red); const bars = [], bg = new T.RoundedBoxGeometry(.32, 1, .32, 2, .04), w1 = mat('#ffffff', .4), w2 = mat(C.gold, .3);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const m = put(L[2], bg, (i * 3 + j * 5) % 11 == 0 ? w2 : w1, -1.61 + i * .46, .3, -1.61 + j * .46); m.userData = { a: rnd() * 6.28, b: .1 + rnd() * .34 }; bars.push(m); }
    // 1 neural network
    slab(L[1], C.cobalt); const nodes = [[4, -1.45], [5, -.48], [5, .48], [2, 1.45]].map(([n, x]) => Array.from({ length: n }, (_, i) => new T.Vector3(x, .34, (i - (n - 1) / 2) * .74))), ball = new T.SphereGeometry(.17, 24, 16), nm = mat('#ffffff', .25), pulse = [];
    nodes.flat().forEach((p, i) => { const b = put(L[1], ball, i > 13 ? mat(C.gold, .25) : nm, p.x, p.y, p.z); pulse.push(b); });
    const pts = []; for (let k = 0; k < 3; k++) for (const a of nodes[k]) for (const b of nodes[k + 1]) pts.push(a, b); L[1].add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#b9ccff' })));
    // 0 timetable
    slab(L[0], C.sky, .24); const tc = [C.red, C.gold, C.cobalt, C.navy, C.white].map(c => mat(c, .35)), r2 = seed(4);
    for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++) { if (r2() < .13) continue; const two = z < 4 && r2() < .2, d = two ? 1.38 : .64; put(L[0], new T.RoundedBoxGeometry(.53, .13, d, 3, .05), tc[Math.floor(r2() * 5)], -1.55 + x * .62, .18, -1.48 + z * .74 + (two ? .37 : 0)); if (two) z++; }
    const ground = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .16 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.scene.add(ground);

    const svg = $('#leads'), li = [...list.children], leads = li.map(() => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.innerHTML = '<line/><circle r="6"/>'; svg.append(n); return n; });
    let W, H, small, x = 0, v = 0, v3 = new T.Vector3();
    return {
      size(w, h) { W = w; H = h; small = W <= 760; S.size(w, h); cam.aspect = w / h; cam.fov = small ? 37 * Math.max(1, 860 / h) : 28.5; },
      rest: S.rest,
      frame({ p, dt, t }) {
        const goal = calm ? 1 : p > .8 ? 0 : ease(span(p, .1, .5));
        if (calm) x = 1; else for (let i = 0; i < 2; i++) { const h = dt / 2; v += ((goal - x) * (p > .8 ? 190 : 260) - v * (p > .8 ? 11 : 26)) * h; x += v * h; }
        const gap = lerp(.68, small ? 1.75 : 1.95, x), mid = gap * 1.5;
        L.forEach((g, i) => { g.position.y = (3 - i) * gap; g.rotation.y = x * (i - 1.5) * .07; });
        all.rotation.y = -.62 + p * 1.15; all.position.y = 0; ground.position.y = -.16;
        cam.position.set(0, mid + lerp(9, 7.6, x), small ? 21 : 19); cam.lookAt(0, mid, 0);
        cam.setViewOffset(W, H, small ? 0 : -W * .08, small ? -H * .004 : 0, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); all.updateMatrixWorld(true);
        for (const b of bars) { const h = .16 + b.userData.b * (1 + Math.sin(t * 1.8 + b.userData.a)) * .62; b.scale.y = h; b.position.y = .12 + h / 2; }
        pulse.forEach((b, i) => b.scale.setScalar(1 + .22 * Math.max(0, Math.sin(t * 3 - b.position.x * 1.7 + i * .15))));
        const show = clamp((x - .55) * 2.6);
        if (small) li.forEach(e => e.style.opacity = '');
        else L.forEach((g, i) => {
          const right = i % 2 == 0 || H < 720, a = all.rotation.y; let best = null; for (const [sx, sz] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) { v3.set(sx, .05, sz).applyMatrix4(g.matrixWorld).project(cam); const X = (v3.x + 1) / 2 * W, Y = (1 - v3.y) / 2 * H; if (!best || (right ? X > best[0] : X < best[0])) best = [X, Y]; }
          const lw = li[i].offsetWidth, tx = right ? Math.min(W - lw - W * .05, best[0] + 74) : Math.max(W * .05, best[0] - 74 - lw), ty = best[1] - 14;
          li[i].style.opacity = show; li[i].style.textAlign = right ? 'left' : 'right'; li[i].style.transform = `translate(${tx}px,${ty}px)`;
          const [ln, c] = leads[i].children, x2 = right ? tx - 12 : tx + lw + 12; leads[i].style.opacity = show; ln.setAttribute('x1', best[0]); ln.setAttribute('y1', best[1]); ln.setAttribute('x2', lerp(best[0], x2, show)); ln.setAttribute('y2', best[1]); c.setAttribute('cx', best[0]); c.setAttribute('cy', best[1]);
        });
        S.draw(cam);
      }
    };
  }, { still: .5 });
})();
