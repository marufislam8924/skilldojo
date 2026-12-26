// Google Analytics. Runs only on the real domain, so previews and local tests are not counted.
if (/^(www\.)?skilldojojp\.com$/.test(location.hostname)) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', 'G-4H9BH3CBXC');
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-4H9BH3CBXC';
  document.head.appendChild(s);
}
