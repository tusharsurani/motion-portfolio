// Spiral gallery: an endless helix of curved tiles. Drag it, fling it, or call a tile round from the list.
(() => {
  const { calm, clamp, lerp, damp, $, scene, tex } = Site, { C, award } = Pics, A = CONTENT.proof;
  $('#prooflist').innerHTML = A.map((p, i) => `<li><button type="button" aria-pressed="false" data-i="${i}"><span>${p.name}</span><span>${p.when}</span></button></li>`).join('');
  const btns = [...document.querySelectorAll('#prooflist button')];
  scene('#proof', sec => {
    const T = THREE, stage = $('#spiral'), S = Site.gl(stage, { env: false }), cam = new T.PerspectiveCamera(32, 1, .1, 60), g = new T.Group(); S.scene.add(g); S.scene.fog = new T.Fog(C.gold, 9.5, 17);
    const N = 30, PER = 9, R = 2.7, STEP = Math.PI * 2 / PER, PITCH = 1.72, inks = [[C.red, C.white], [C.cobalt, C.white], [C.navy, C.white], [C.white, C.navy], [C.plum, C.white], [C.white, C.red]];
    // a sheet bent round the cylinder, following the climb of the spiral
    const wide = STEP * .92, geo = new T.PlaneGeometry(1, 1, 20, 1), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const a = q.getX(i) * wide; q.setXYZ(i, Math.sin(a) * R, q.getY(i) * 1.3 + a / (Math.PI * 2) * PITCH, Math.cos(a) * R); } geo.computeVertexNormals();
    const back = new T.MeshBasicMaterial({ color: '#b9720a', side: T.BackSide }), pics = Pics.set.map(c => new T.MeshBasicMaterial({ map: tex(c) })), awards = A.map((p, i) => new T.MeshBasicMaterial({ map: tex(award(p, ...inks[i % inks.length])) }));
    let k = 0; const tiles = Array.from({ length: N }, (_, i) => { const isA = i % 5 === 0, m = new T.Mesh(geo, isA ? awards[i / 5] : pics[k++ % pics.length]); m.add(new T.Mesh(geo, back)); m.userData = { i, a: isA ? i / 5 : -1 }; g.add(m); return m; });
    let pos = 0, v = 0, goal = null, drag = null, idle = 0, front = -1, W, H, small;
    const mark = a => { if (a === front) return; front = a; btns.forEach((b, i) => b.setAttribute('aria-pressed', i === a)); };
    btns.forEach((b, i) => b.onclick = () => { const to = i * 5, d = ((to - pos) % N + N * 1.5) % N - N / 2; goal = pos + d; idle = 0; if (calm) { pos = goal; mark(i); kick = 1; } });
    let kick = 0;
    stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, id: e.pointerId }; stage.setPointerCapture(e.pointerId); goal = null; v = 0; });
    stage.addEventListener('pointermove', e => { if (!drag) return; const d = -(e.clientX - drag.x) / (small ? 78 : 118); drag.x = e.clientX; pos += d; v = lerp(v, d * 60, .4); idle = 0; kick = 1; });
    const up = () => drag = null; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    return {
      size(w, h) { W = w; H = h; small = innerWidth <= 760; S.size(w, h); cam.aspect = w / h; cam.position.set(0, small ? .5 : .9, small ? 12.4 : 11.6); cam.lookAt(0, 0, 0); small ? cam.clearViewOffset() : cam.setViewOffset(w, h, -w * .2, 0, w, h); cam.updateProjectionMatrix(); g.rotation.z = small ? .1 : .16; },
      rest: S.rest, busy: () => !!kick,
      frame({ dt, vel }) {
        kick = 0; idle += dt;
        if (!drag) { if (goal != null) { const f = (goal - pos) * 34 - v * 8.4; v += f * dt; pos += v * dt; if (Math.abs(goal - pos) < .002 && Math.abs(v) < .01) { pos = goal; v = 0; if (idle > 5) goal = null; } } else { const drift = calm ? 0 : .32 + vel * .0035; v = damp(v, drift, 1.8, dt); pos += v * dt; } }
        let best = 9, a = -1;
        for (const m of tiles) { const u = ((m.userData.i - pos) % N + N * 1.5) % N - N / 2; m.position.y = u / PER * PITCH; m.rotation.y = u * STEP; m.visible = Math.abs(m.position.y) < 4.2; if (Math.abs(u) < best) { best = Math.abs(u); a = m.userData.a; } }
        mark(a); S.draw(cam);
      }
    };
  }, { still: 0 });
})();
