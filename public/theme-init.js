/* Runs before styles.css so the saved Light/Dark choice is applied with no flash of the wrong theme. */
(function () {
  var t = 'dark';
  try { if (localStorage.getItem('sitestash_theme') === 'light') t = 'light'; } catch (e) {}
  document.documentElement.setAttribute('data-theme', t);
  if (t === 'light') {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', '#e4e8ee');
    var a = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (a) a.setAttribute('content', 'default');
  }
})();
