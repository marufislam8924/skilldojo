// Google Analytics. Runs only on the real domain, so previews and local tests are not counted.
(function () {
  const ID = 'G-4H9BH3CBXC';
  if (!/^(www\.)?skilldojojp\.com$/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID, { send_page_view: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  // Pages here are #hash routes, so report each one as its own page.
  let last = null;
  function view() {
    const h = location.hash.slice(1) || 'home';
    if (h === last) return;
    last = h;
    gtag('event', 'page_view', {
      page_title: h === 'home' ? 'Home' : h.replace(/-/g, ' '),
      page_location: location.origin + '/' + (h === 'home' ? '' : h) + location.search
    });
  }
  addEventListener('hashchange', view);
  view();
})();
