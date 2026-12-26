// Gravity page: every piece of the contact page becomes a solid body you can grab and throw. Links still work.
(() => {
  const { calm, clamp, ease, $, scene } = Site, { C } = Pics, pit = $('#pit'), btn = $('#drop');
  $('#pit h2').innerHTML = 'Got messy data? Write to me.'.split(' ').map(w => `<span class="fall" aria-hidden="true">${w}</span>`).join('');
  $('#links').innerHTML = CONTENT.links.map(l => `<a class="fall" href="${l.href}"${l.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${l.text}</a>`).join('');
  const cc = [[C.gold, C.navy], [C.white, C.navy], [C.cobalt, C.white], [C.plum, C.white], [C.sky, C.navy]];
  $('#chips').innerHTML = CONTENT.chips.map((t, i) => `<span class="fall" style="background:${cc[i % 5][0]};color:${cc[i % 5][1]}">${t}</span>`).join('');
  $('#face').src = PHOTO;

  scene('#contact', sec => {
    const M = Matter, eng = M.Engine.create({ enableSleeping: false }), walls = []; eng.gravity.y = 1.15;
    let items = [], live = false, back = 0, grab = null, W, H;
    const place = () => { for (const o of items) o.el.style.transform = o.b ? `translate(${(o.b.position.x - o.x).toFixed(1)}px,${(o.b.position.y - o.y).toFixed(1)}px) rotate(${o.b.angle.toFixed(4)}rad)` : ''; };
    function fence() { M.Composite.remove(eng.world, walls); walls.length = 0; const t = 200, o = { isStatic: true, restitution: .3, friction: .6 }; walls.push(M.Bodies.rectangle(W / 2, H + t / 2, W * 3, t, o), M.Bodies.rectangle(-t / 2, H / 2 - H, t, H * 5, o), M.Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 5, o), M.Bodies.rectangle(W / 2, -H * 1.2, W * 3, t, o)); M.Composite.add(eng.world, walls); }
    function drop() {
      const r0 = pit.getBoundingClientRect(); items = [...pit.querySelectorAll('.fall')].map((el, i) => {
        const r = el.getBoundingClientRect(), face = el.id === 'face', x = r.left - r0.left + r.width / 2, y = r.top - r0.top + r.height / 2, round = getComputedStyle(el).borderTopLeftRadius, rad = clamp(parseFloat(round) || 3, 3, r.height / 2 - 1), h = el.tagName === 'SPAN' && el.closest('h2') ? r.height * .74 : r.height;
        const b = face ? M.Bodies.trapezoid(x, y, r.width * .98, r.height * .88, .42, { restitution: .25, friction: .5, density: .0011 }) : M.Bodies.rectangle(x, y, r.width, h, { chamfer: { radius: Math.min(rad, h / 2 - 1) }, restitution: .38, friction: .35, frictionAir: .008, density: .0016 });
        M.Body.setPosition(b, { x, y }); M.Body.setAngularVelocity(b, (Math.random() - .5) * .09); M.Body.setVelocity(b, { x: (Math.random() - .5) * 5, y: -Math.random() * 5 }); return { el, x, y, b };
      });
      M.Composite.add(eng.world, items.map(o => o.b)); live = true; pit.classList.add('live'); btn.textContent = 'Put it all back'; btn.setAttribute('aria-pressed', 'true');
    }
    function tidy(now) { grab = null; live = false; pit.classList.remove('live'); M.Composite.remove(eng.world, items.map(o => o.b)); for (const o of items) { const a = o.b.angle % (Math.PI * 2); o.from = { x: o.b.position.x - o.x, y: o.b.position.y - o.y, a: a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a }; } back = now ? 0 : 1; if (now) items.forEach(o => o.el.style.transform = ''); btn.textContent = 'Turn on gravity'; btn.setAttribute('aria-pressed', 'false'); }
    btn.onclick = () => live ? tidy(calm) : !back && drop();

    let moved = 0;
    const pt = e => { const r = pit.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    pit.addEventListener('pointerdown', e => { if (!live) return; const el = e.target.closest('.fall'), o = items.find(i => i.el === el); if (!o) return; const p = pt(e); moved = 0; if (e.pointerType === 'mouse') e.preventDefault(); const d = M.Vector.rotate(M.Vector.sub(p, o.b.position), -o.b.angle); grab = { id: e.pointerId, c: M.Constraint.create({ pointA: p, bodyB: o.b, pointB: M.Vector.rotate(d, o.b.angle), length: 0, stiffness: .12, damping: .08 }), s: p }; M.Composite.add(eng.world, grab.c); });
    addEventListener('pointermove', e => { if (!grab || e.pointerId !== grab.id) return; const p = pt(e); grab.c.pointA = { x: clamp(p.x, 4, W - 4), y: clamp(p.y, 4, H - 4) }; moved = Math.max(moved, Math.hypot(p.x - grab.s.x, p.y - grab.s.y)); });
    const free = e => { if (grab && e.pointerId === grab.id) { M.Composite.remove(eng.world, grab.c); grab = null; } }; addEventListener('pointerup', free); addEventListener('pointercancel', free);
    pit.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true); pit.addEventListener('dragstart', e => e.preventDefault());

    let acc = 0;
    return {
      size(w, h) { if (live && w !== W) tidy(true); W = w; H = h; fence(); },
      busy: () => live,
      frame({ dt }) {
        if (live) { acc = Math.min(acc + dt, .05); while (acc >= 1 / 120) { M.Engine.update(eng, 1000 / 120); acc -= 1 / 120; } for (const o of items) { const p = o.b.position; if (p.y > H + 300 || p.x < -300 || p.x > W + 300) { M.Body.setPosition(o.b, { x: W / 2, y: 60 }); M.Body.setVelocity(o.b, { x: 0, y: 0 }); } } place(); }
        else if (back) { back = Math.max(0, back - dt / .75); const k = back ? Math.pow(back, 3) * (1 - 2.2 * (1 - back)) : 0; for (const o of items) o.el.style.transform = back ? `translate(${o.from.x * k}px,${o.from.y * k}px) rotate(${o.from.a * k}rad)` : ''; }
      }
    };
  }, { still: .5 });
})();
