// Letter portal and particle scatter share one stage: the page sits behind a giant T,
// and what you see through the T is a portrait made of 90,000 loose dots.
(() => {
  const { calm, phone, clamp, lerp, span, ease, damp, $, scene } = Site;

  scene('#top', () => {
    const cv = $('#dots'), cover = $('#cover'), g = cover.getContext('2d'), words = $('#covercopy'), hint = $('#coverhint'), hero = $('#hero'), nav = $('#nav');
    const N = phone() ? 42000 : 90000;
    $('#dotcount').textContent = N.toLocaleString('en-IN');
    if (matchMedia('(pointer:coarse)').matches) $('#blowwith').textContent = 'finger';
    const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) { cv.remove(); $('#top .stage').style.background = `#fff url(${PHOTO}) right 4vw bottom / auto 62% no-repeat`; }

    // ---- place the dots: darker parts of the photo collect more of them
    const HX = new Float32Array(N), HY = new Float32Array(N), P = new Float32Array(N * 2), V = new Float32Array(N * 2), look = new Float32Array(N * 4);
    let ready = false, born = 0, awake = true;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = 360; c.height = 480; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(img, 0, 0);
      const d = k.getImageData(0, 0, 360, 480).data, cum = new Float32Array(360 * 480); let sum = 0;
      for (let i = 0; i < cum.length; i++) cum[i] = sum += d[i * 4] / 255 * (d[i * 4 + 2] > 128 ? 3 : 1);
      for (let n = 0; n < N; n++) {
        const r = (n + Math.random()) / N * sum; let a = 0, b = cum.length - 1;
        while (a < b) { const m = (a + b) >> 1; cum[m] < r ? a = m + 1 : b = m; }
        const x = (a % 360 + Math.random()) * 2, y = (Math.floor(a / 360) + Math.random()) * 2, red = d[a * 4 + 2] > 128, dark = d[a * 4] / 255;
        // the photo is cropped at the sleeves, so let those edges dissolve into mist
        const edge = Math.max(0, 1 - Math.min(x, 720 - x) / 120) * ease(span(y, 610, 800)), out = Math.random() < edge * .8 ? Math.pow(Math.random(), 2.2) * 210 * edge : 0;
        HX[n] = x + (x < 360 ? -out : out); HY[n] = y + out * (Math.random() - .7) * .5;
        // relief: an egg for the head, a barrel for the chest, so the bust can turn
        const e = 1 - ((x - 360) / 172) ** 2 - ((y - 300) / 235) ** 2, nose = Math.exp(-(((x - 358) / 34) ** 2) - ((y - 350) / 60) ** 2) * 46;
        const chest = y > 500 ? 70 * Math.sqrt(Math.max(0, 1 - ((x - 360) / 380) ** 2)) - 20 : 0;
        look[n * 4] = Math.max(e > 0 ? Math.sqrt(e) * 150 + nose : 0, chest);
        look[n * 4 + 1] = red ? 1.9 : .75 + dark * .75 + Math.random() * .35;
        look[n * 4 + 2] = red ? 1 : 0; look[n * 4 + 3] = Math.random();
        const q = Math.random() * 6.283, s = calm ? 0 : 120 + Math.random() * 620;
        P[n * 2] = x + Math.cos(q) * s; P[n * 2 + 1] = y + Math.sin(q) * s * .7;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, bl); gl.bufferData(gl.ARRAY_BUFFER, look, gl.STATIC_DRAW); ready = true;
    };

    let U, bp, bl;
    if (gl) {
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, `
        attribute vec2 p; attribute vec4 l; uniform vec2 res, off; uniform float sc, dpr, t; uniform vec2 turn; varying vec4 c;
        void main(){
          vec2 q = p - vec2(360., 420.);
          float z = l.x;
          q.x = q.x * cos(turn.x) + z * sin(turn.x); q.y += z * sin(turn.y) * .8;
          q += vec2(sin(t * 1.1 + l.w * 40. + p.y * .02), cos(t * .9 + l.w * 31. + p.x * .02)) * 1.1;
          vec2 s = off + q * sc;
          gl_Position = vec4(s.x / res.x * 2. - 1., 1. - s.y / res.y * 2., 0., 1.);
          gl_PointSize = max(1., l.y * sc * dpr * 1.62);
          c = l.z > .5 ? vec4(.886, .239, .18, 1.) : vec4(mix(vec3(.078, .11, .227), vec3(.17, .25, .5), l.w * l.w), 1.);
        }`));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float; varying vec4 c;
        void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .36, d); gl_FragColor = c * a; }`));
      gl.linkProgram(pr); gl.useProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
      U = Object.fromEntries(['res', 'off', 'sc', 'dpr', 't', 'turn'].map(n => [n, gl.getUniformLocation(pr, n)]));
      bp = gl.createBuffer(); bl = gl.createBuffer();
      const ap = gl.getAttribLocation(pr, 'p'), al = gl.getAttribLocation(pr, 'l');
      gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, P.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bl); gl.bufferData(gl.ARRAY_BUFFER, look, gl.STATIC_DRAW); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 4, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      img.src = DOTS;
    }

    // ---- cursor wind
    const m = { x: -1e4, y: -1e4, px: -1e4, py: -1e4, vx: 0, vy: 0, nx: 0, ny: 0 };
    const stage = $('#top .stage');
    stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.nx = m.x / r.width - .5; m.ny = m.y / r.height - .5; awake = true; });
    stage.addEventListener('pointerleave', () => { m.x = m.px = -1e4; });

    let W = 1, H = 1, D = 1, T, A, B, turnX = 0, turnY = 0;
    function size(w, h) {
      W = w; H = h; D = Math.min(devicePixelRatio, 2);
      for (const c of [cv, cover]) { c.width = W * D; c.height = H * D; }
      gl?.viewport(0, 0, cv.width, cv.height);
      const small = W <= 760;
      // the letter: a bar on a stem
      let th = small ? Math.min(H * .76, W * 1.7) : H * .8, tw = small ? W * .88 : Math.min(th * .98, W * .5);
      T = { x: small ? W * .06 : Math.max(W * .05, 18), y: small ? Math.max(H * .07, (H - th) * .4) : (H - th) / 2, w: tw, h: th, bar: th * .27, stem: tw * .38 };
      T.cx = T.x + T.w / 2; T.py = T.y + T.h * .56;
      // "ushar Surani" hangs under the right arm of the T
      const nx = T.cx + T.stem / 2 + T.w * .035, ny = T.y + T.bar + T.h * .06, room = W - nx - W * .045;
      const fs = small ? Math.min(room / 3.05, 60) : Math.min(room / 3.12, T.h * .33);
      words.style.left = nx + 'px'; words.style.top = ny + 'px'; words.style.fontSize = fs + 'px';
      T.nx = nx; T.ny = ny;
      A = { sc: T.h * 1.16 / 960, x: T.cx, y: T.y + T.h * .5 };
      B = small ? { sc: H * .5 / 960 * 1.12, x: W * .5, y: H * .5 + H * .5 * .52 } : { sc: H * 1.0 / 960, x: W * .735, y: H * .5 - H * .055 };
      if (small) B.sc = clamp((H - hero.offsetTop - hero.offsetHeight - 10) / 850, .28, B.sc); // stay clear of the words above
      B.y = H - (960 - 420) * B.sc;
    }

    function sim(dt, view) {
      const inv = 1 / view.sc, cx = (m.x - view.x) * inv + 360, cy = (m.y - view.y) * inv + 420, hit = m.x > -1e3;
      if (hit && m.px > -1e3) { m.vx = lerp(m.vx, clamp((m.x - m.px) * inv / dt, -4200, 4200), .5); m.vy = lerp(m.vy, clamp((m.y - m.py) * inv / dt, -4200, 4200), .5); } else m.vx = m.vy = 0;
      m.px = m.x; m.py = m.y;
      const age = clamp(born / 2.2), k = lerp(3, 26, age * age), c = Math.exp(-lerp(3.2, 4.6, age) * dt), R = 92, R2 = R * R, gust = Math.hypot(m.vx, m.vy);
      let energy = 0;
      for (let i = 0, j = 0; i < N; i++, j += 2) {
        let x = P[j], y = P[j + 1], vx = V[j], vy = V[j + 1];
        vx += (HX[i] - x) * k * dt; vy += (HY[i] - y) * k * dt;
        if (hit) {
          const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const d = Math.sqrt(d2) + .01, f = 1 - d / R, r = look[j * 2 + 3], push = (520 + gust * 1.5) * f * (.4 + r * 1.2) * 14 * dt;
            vx += (dx / d * .75 - dy / d * .35 * (r - .4)) * push + m.vx * f * (.3 + r) * 9 * dt;
            vy += (dy / d * .75 + dx / d * .35 * (r - .4)) * push + m.vy * f * (.3 + r) * 9 * dt;
          }
        }
        vx *= c; vy *= c; V[j] = vx; V[j + 1] = vy; P[j] = x + vx * dt; P[j + 1] = y + vy * dt; energy += vx * vx + vy * vy;
      }
      awake = hit || born < 5 || energy > N * .4;
    }

    function drawCover(z, S) {
      const s = Math.exp(Math.log(S) * z), sx = lerp(T.cx, W / 2, ease(clamp(z * 1.6))), sy = lerp(T.py, H / 2, ease(clamp(z * 1.6)));
      g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#e23d2e'; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'destination-out'; g.translate(sx, sy); g.scale(s, s); g.translate(-T.cx, -T.py);
      g.beginPath(); g.rect(T.x, T.y, T.w, T.bar); g.rect(T.cx - T.stem / 2, T.y, T.stem, T.h); g.fill();
      words.style.transform = `translate(${sx + (T.nx - T.cx) * s - T.nx}px,${sy + (T.ny - T.py) * s - T.ny}px) scale(${s})`;
    }

    return {
      size,
      busy: () => !ready || awake,
      rest() { nav.classList.add('on'); },
      frame({ p, dt, t }) {
        const z = calm ? 1 : span(p, .02, .66), open = z >= 1, S = Math.max(W / T.stem, H / (T.h * .8)) * 1.12;
        cover.style.display = words.style.display = open ? 'none' : ''; hint.style.opacity = calm ? 0 : 1 - span(p, 0, .08);
        nav.classList.toggle('on', calm || p > .6);
        const seen = calm ? 1 : span(p, .42, .62); hero.style.opacity = seen; hero.style.visibility = seen ? '' : 'hidden';
        if (!open) drawCover(z * z * (1.6 - .6 * z), S);
        if (!gl || !ready) return;
        born += dt;
        const e = ease(span(p, .05, .66)), f = calm ? 1 : e, view = { sc: lerp(A.sc, B.sc, f), x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f) };
        turnX = damp(turnX, calm ? 0 : -m.nx * .55, 5, dt); turnY = damp(turnY, calm ? 0 : m.ny * .3, 5, dt);
        if (awake) { sim(Math.max(dt, .004), view); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P); }
        gl.uniform2f(U.res, W, H); gl.uniform2f(U.off, view.x, view.y); gl.uniform1f(U.sc, view.sc); gl.uniform1f(U.dpr, D); gl.uniform1f(U.t, t); gl.uniform2f(U.turn, turnX, turnY);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
      }
    };
  }, { still: 1 });
})();
