/* EWI — shared auth + logout
   Persistence: localStorage + 1-year cookie (double fallback so a signed-in
   user stays signed in until they press Logout). */
(function () {
  var AUTH_KEY = 'ewi_auth';

  // Canonical address: localhost and 127.0.0.1 are different sites for storage —
  // always land on 127.0.0.1 so a saved session applies everywhere.
  if (window.location.hostname === 'localhost') {
    window.location.replace('http://127.0.0.1:' + (window.location.port || '80') + window.location.pathname + window.location.search + window.location.hash);
    return;
  }

  function getCookie(k) {
    var parts = document.cookie ? document.cookie.split('; ') : [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].split('=');
      if (p[0] === k) return p[1];
    }
    return null;
  }

  function isAuthed() {
    var ls = null;
    try { ls = localStorage.getItem(AUTH_KEY); } catch (e) {}
    return ls === 'true' || getCookie(AUTH_KEY) === 'true';
  }

  function doLogout() {
    try { localStorage.removeItem(AUTH_KEY); } catch (e) {}
    document.cookie = AUTH_KEY + '=; max-age=0; path=/';
    window.location.replace('login.html');
  }

  window.ewiPersistLogin = function () {
    try { localStorage.setItem(AUTH_KEY, 'true'); } catch (e) {}
    document.cookie = AUTH_KEY + '=true; max-age=31536000; path=/; SameSite=Lax';
  };
  window.ewiIsAuthed = isAuthed;
  window.ewiLogout = doLogout;
  window.logout = doLogout; // legacy onclick handlers

  // Page guard — pages including this file require sign-in
  if (!isAuthed()) {
    window.location.replace('login.html');
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Sidebar "Logout" entries are scraped as links to home.html — turn them into real logout actions
    var sidebarLinks = document.querySelectorAll('.yoo-sidebarheader a[href="home.html"]');
    for (var i = 0; i < sidebarLinks.length; i++) {
      var a = sidebarLinks[i];
      if (a.textContent.indexOf('Logout') !== -1) {
        a.setAttribute('href', '#');
      }
    }
    // Delegated logout, capture phase: the template's toggle script calls
    // stopPropagation() on clicks inside .yoo-dropdown, which would swallow a
    // bubble-phase listener. Capture runs first. Works for static sidebar
    // links AND for menu items injected later by ui.js.
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-ewi-logout], .yoo-sidebarheader a[href="#"]');
      if (!el) return;
      var txt = (el.textContent || '').trim();
      if (el.hasAttribute('data-ewi-logout') || txt === 'Logout') {
        e.preventDefault();
        e.stopPropagation();
        doLogout();
      }
    }, true);
  });
})();
