// Fonts and pictures first, then motion. Also keeps the menu in step with the page.
Pics.ready().then(Site.start).catch(e => { console.error(e); document.querySelectorAll('main > section').forEach(s => s.classList.add('flat')); Site.$('#cover').remove(); Site.$('#covercopy').remove(); });
{
  const links = [...document.querySelectorAll('#nav a')], io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('main > section').forEach(s => io.observe(s));
}
