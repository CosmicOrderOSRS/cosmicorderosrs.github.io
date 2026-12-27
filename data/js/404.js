(function () {
    const el = document.getElementById('missing-path');
    if (!el) return;
    const loc = window.location.pathname + window.location.search;
    el.textContent = loc || '/';
})();