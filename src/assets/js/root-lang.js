// The root page. On a phone it opens the English home page unless the visitor chose Bahasa Indonesia in the language
// selector. On larger screens a visitor who chose a language before goes straight to it; first-time visitors, and
// search engines, see the page itself and choose: an automatic redirect would keep the domain's own address out of search.
try {
  var bot = /bot|crawl|spider|slurp|lighthouse|pagespeed|preview/i.test(navigator.userAgent);
  if (!bot && window.matchMedia && window.matchMedia("(max-width: 767.98px)").matches) {
    location.replace(localStorage.getItem("langChoice") === "id" ? "/id/" : "/en/");
  } else {
    var p = localStorage.getItem("lang"); if (p === "id" || p === "en") location.replace("/" + p + "/");
  }
} catch (e) { /* storage blocked: stay */ }
