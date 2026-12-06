// Phones open the site in English. An Indonesian page shows on a phone only after the visitor picks Bahasa Indonesia in
// the language selector (stored as "langChoice") or follows a link that carries ?lang=id. Larger screens are unaffected,
// and search engines are never redirected, so the Indonesian pages stay in search results.
(function () {
  try {
    var s = document.currentScript, en = s && s.getAttribute("data-en");
    if (!en || !window.matchMedia || !window.matchMedia("(max-width: 767.98px)").matches) return;
    if (/bot|crawl|spider|slurp|lighthouse|pagespeed|preview/i.test(navigator.userAgent)) return;
    var q = /[?&]lang=(id|en)(?:&|$)/.exec(location.search), choice = null;
    try { if (q) localStorage.setItem("langChoice", q[1]); choice = localStorage.getItem("langChoice"); } catch (e) { choice = q && q[1]; }
    if (choice !== "id") location.replace(en + location.hash);
  } catch (e) { /* stay on the page */ }
})();
