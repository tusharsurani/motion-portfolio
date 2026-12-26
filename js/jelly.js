// Jelly scroll: real text, not a picture. Every word and shape in a card rides one wobbling curve.
(() => {
  const { calm, clamp, seed, $, scene } = Site, { C } = Pics;
  const u = (bg, txt = '', cls = '', more = '') => `<u data-j class="${cls}" style="background:${bg};${more}">${txt}</u>`;
  const art = {
    timetable() { const r = seed(12), c = [C.navy, C.red, C.white, C.cobalt]; let h = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<b data-j>${d}</b>`).join(''); for (let i = 0; i < 24; i++) h += r() < .16 ? u('#141c3a22') : u(c[Math.floor(r() * 4)]); return `<div class="art tt" aria-hidden="true">${h}</div>`; },
    matrix() { const r = seed(31); let h = ''; for (let i = 0; i < 45; i++) { const v = r(); h += v < .42 ? u(C.white) : v < .58 ? u(C.gold) : u('transparent', '', '', 'box-shadow:inset 0 0 0 3px #ffffff66'); } return `<div class="art mx" aria-hidden="true">${h}</div>`; },
    tokens() { return `<div class="art tk" aria-hidden="true">${[['I', 0], ['cannot', 1], ['sleep', 1], ['before', 0], ['my', 0], ['exams', 1]].map(([w, k]) => u(k ? C.navy : '#141c3a1c', w, k ? '' : 'off', k ? 'color:#fff' : '')).join('')}<span class="brk"></span>${[['stress', 1], ['anxiety', 0], ['depression', 0]].map(([w, k]) => u(k ? C.red : 'transparent', w, '', k ? 'color:#fff' : 'box-shadow:inset 0 0 0 2px #141c3a')).join('')}</div>`; },
    chat() { return `<div class="art bb" aria-hidden="true">${u(C.white, 'When is the library open?', '', 'color:' + C.navy)}${u(C.gold, 'Here are the library hours.', '', 'color:' + C.navy)}${u(C.white, 'Thanks!', '', 'color:' + C.navy)}</div>`; }
  };
  const words = s => s.split(' ').map(w => `<i>${w}</i>`).join(' ');
  $('#cards').innerHTML = CONTENT.projects.map(p => `<article style="--fill:${p.fill};--ink:${p.ink}">
    <svg class="skin" aria-hidden="true"><path/></svg><div class="in">${art[p.art]()}
    <h3>${words(p.name)}</h3><p class="line">${words(p.line)}</p>
    <ul>${p.points.concat(p.result || []).map(x => `<li>${words(x)}</li>`).join('')}</ul>
    <p class="tech">${words(p.tech)}</p></div></article>`).join('');

  scene('#projects', sec => {
    const cards = [...sec.querySelectorAll('article')].map((el, i) => ({ el, path: $('path', el), b: 0, v: 0, k: 105 + i * 16, c: 5.6 + i * .5, it: [] }));
    const skin = (c, b) => { const { w, h } = c, r = 6; c.path.setAttribute('d', `M0 ${r}Q0 0 ${r} 0Q${w / 2} ${2 * b} ${w - r} 0Q${w} 0 ${w} ${r}C${w + b * .1} ${h * .33} ${w + b * .1} ${h * .66} ${w} ${h - r}Q${w} ${h} ${w - r} ${h}Q${w / 2} ${h + 2 * b} ${r} ${h}Q0 ${h} 0 ${h - r}C${-b * .1} ${h * .66} ${-b * .1} ${h * .33} 0 ${r}Z`); };
    function size() {
      for (const c of cards) {
        for (const o of c.it) o.el.style.transform = '';
        const r = c.el.getBoundingClientRect(); c.w = r.width; c.h = r.height; c.rest = false;
        c.it = [...c.el.querySelectorAll('i,[data-j]')].map(el => { const q = el.getBoundingClientRect(); return { el, x: clamp(((q.left + q.width / 2) - r.left) / r.width * 2 - 1, -1, 1) }; }); skin(c, 0); c.b = c.v = 0;
      }
    }
    return {
      size,
      frame({ vel, dt }) {
        for (const c of cards) {
          const goal = clamp(vel * .03, -84, 84);
          for (let i = 0; i < 2; i++) { const h = dt / 2; c.v += ((goal - c.b) * c.k - c.v * c.c) * h; c.b += c.v * h; }
          if (!goal && Math.abs(c.b) < .08 && Math.abs(c.v) < 1) { if (c.rest) continue; c.b = c.v = 0; c.rest = true; } else c.rest = false;
          const b = c.b, s = -4 * b / c.w; skin(c, b);
          for (const o of c.it) o.el.style.transform = b ? `translateY(${(b * (1 - o.x * o.x)).toFixed(2)}px) rotate(${(Math.atan(s * o.x)).toFixed(4)}rad)` : '';
        }
      }
    };
  });
})();
