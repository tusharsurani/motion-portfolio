// The motion engine: one animation loop, one scroll reading, scenes that sleep when off screen.
window.Site = (() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) root.classList.add('calm');
  const phone = () => innerWidth <= 760;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  // seeded random, so drawings look the same on every visit
  const seed = n => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };

  const scenes = [];
  // make(section) returns { size(w,h), frame(s), rest() }. still = the progress shown when motion is reduced.
  const scene = (sel, make, { still = 0, margin = 0 } = {}) => scenes.push({ el: $(sel), make, still, margin, p: null });

  let vh = innerHeight, vel = 0, lastY = scrollY, last = 0;
  const box = s => s.el.querySelector(':scope > .stage') || s.el;

  function measure() {
    vh = innerHeight;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect(), b = box(s);
      s.top = r.top + scrollY; s.h = r.height;
      const w = b.clientWidth, h = b.clientHeight;
      if (s.live && (w !== s.w || h !== s.bh)) { s.w = w; s.bh = h; s.live.size?.(w, h); s.fresh = true; }
    }
  }
  function wake(s) {
    if (s.live || s.dead) return;
    try {
      s.live = s.make(s.el) || {};
      const b = box(s); s.w = b.clientWidth; s.bh = b.clientHeight; s.live.size?.(s.w, s.bh); s.fresh = true;
    } catch (e) { s.dead = true; s.el.classList.add('flat'); console.warn('Scene skipped:', s.el.id, e); }
  }
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const y = scrollY; vel = damp(vel, (y - lastY) / dt, 14, dt); lastY = y;
    if (Math.abs(vel) < 1) vel = 0;
    for (const s of scenes) {
      const top = s.top - y, seen = top < vh + s.margin && top + s.h > -s.margin;
      if (!seen) { if (s.on) { s.on = false; s.live?.rest?.(); s.p = null; } continue; }
      wake(s); if (!s.live) continue;
      const first = !s.on; s.on = true;
      const raw = calm ? s.still : s.h > vh + 4 ? clamp(-top / (s.h - vh)) : clamp((vh - top) / (vh + s.h));
      s.p = s.p == null ? raw : damp(s.p, raw, 16, dt);
      if (Math.abs(s.p - raw) < 1e-5) s.p = raw;
      if (calm && !first && !s.fresh && !s.live.busy?.()) continue;
      s.fresh = false;
      s.live.frame?.({ p: s.p, raw, dt, t: calm ? 0 : now / 1000, vel: calm ? 0 : vel, first, top });
    }
  }

  // three.js helper: a renderer that fits its stage and frees memory while off screen
  function gl(stage, { alpha = true, env = true } = {}) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, phone() ? 1.75 : 2));
    r.domElement.setAttribute('aria-hidden', 'true');
    stage.prepend(r.domElement);
    const scene3 = new THREE.Scene(); let W = 1, H = 1, tiny = false;
    if (env) { const g = new THREE.PMREMGenerator(r); scene3.environment = g.fromScene(new THREE.RoomEnvironment(), .04).texture; g.dispose(); }
    return {
      r, scene: scene3,
      size(w, h) { W = w; H = h; tiny = false; r.setSize(w, h, false); },
      draw(cam) { if (tiny) { tiny = false; r.setSize(W, H, false); } r.render(scene3, cam); },
      rest() { tiny = true; r.setSize(2, 2, false); }
    };
  }
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  function start() {
    measure();
    new ResizeObserver(measure).observe(document.body);
    addEventListener('resize', measure);
    requestAnimationFrame(t => { last = t; tick(t); });
    // build the remaining scenes while the reader is still on the first one
    const queue = scenes.slice(), idle = window.requestIdleCallback || (f => setTimeout(f, 120));
    const next = () => { const s = queue.shift(); if (!s) return; wake(s); if (!s.on) s.live?.rest?.(); idle(next, { timeout: 1500 }); };
    setTimeout(next, 900);
  }
  return { calm, phone, clamp, lerp, span, ease, damp, $, el, seed, scene, gl, tex, start, measure };
})();
