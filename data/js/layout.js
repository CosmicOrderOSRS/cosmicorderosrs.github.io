async function loadPartial(targetId, url) {
    const target = document.getElementById(targetId);
    if (!target) return;

    try {
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        target.innerHTML = await res.text();
    } catch (err) {
        console.error(`Failed to load ${url}:`, err);
    }
}

function setActiveNavLink() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a[data-nav]').forEach(link => {
        link.classList.toggle('active', link.dataset.nav === path);
    });
}

(async function initLayout() {
    await Promise.all([
        loadPartial('site-header', '/data/partials/header.html'),
        loadPartial('site-footer', '/data/partials/footer.html')
    ]);
    setActiveNavLink();
})();
