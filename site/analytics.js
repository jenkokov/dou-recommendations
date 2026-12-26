// Google Analytics, only on the live site.
if (location.hostname === 'rec.jenko.online') {
  const ID = 'G-CVEFYPPJVH';
  window.dataLayer = [];
  // gtag.js expects the arguments object itself, not an array.
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(script);

  const select = (type, id) => gtag('event', 'select_content', { content_type: type, content_id: id.slice(0, 100) });

  const onLink = (event) => {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (link.matches('.banner')) return select('banner', link.href);
    const item = link.closest('.item');
    if (item) select(link.matches('.watch') ? 'episode' : 'recommendation', `${item.id} ${item.querySelector('h3').textContent}`);
  };
  document.addEventListener('click', onLink);
  document.addEventListener('auxclick', onLink);
  document.querySelector('#random').addEventListener('click', () => select('random', location.hash.slice(1)));

  // Send a search once the visitor stops typing.
  let timer;
  let last = '';
  document.querySelector('#q').addEventListener('input', (event) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const term = event.target.value.trim().toLowerCase();
      if (term.length > 1 && term !== last) gtag('event', 'search', { search_term: term.slice(0, 100) });
      last = term;
    }, 1500);
  });
}
