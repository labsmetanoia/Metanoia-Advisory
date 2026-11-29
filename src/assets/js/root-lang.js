// The root page: a visitor who chose a language before goes straight to it. First-time visitors, and search
// engines, see the page itself and choose; an automatic redirect would keep the domain's own address out of search.
try { const p = localStorage.getItem("lang"); if (p === "id" || p === "en") location.replace(`/${p}/`); } catch (e) { /* storage blocked: stay */ }
