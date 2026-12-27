function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderRankError(elId, message) {
    const list = document.getElementById(elId);
    if (!list) return;
    list.innerHTML = `<li style="color: var(--text-muted);">${escapeHtml(message)}</li>`;
}

async function loadRanks() {
    try {
        const res = await fetch('data/ranks.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        const renderList = (elId, items) => {
            const list = document.getElementById(elId);
            if (!list || !Array.isArray(items)) return;

            list.innerHTML = items.map((r) => `
                <li>
                    <span class="rank-icon">
                        <img src="${escapeHtml(r.icon)}" alt="" class="rank-icon-img" width="20" height="20" loading="lazy" decoding="async">
                    </span>
                    <span>
                        <span class="rank-name">${escapeHtml(r.name)}</span>
                        ${r.perm ? `<span class="rank-perm">— ${escapeHtml(r.perm)}</span>` : ''}
                    </span>
                </li>
            `).join('');
        };

        renderList('clan-rank-list', data.clan_ranks);
        renderList('fc-rank-list', data.fc_ranks);

        const updatedEl = document.getElementById('fc-updated-date');
        if (updatedEl && data.fc_updated) {
            updatedEl.textContent = `Updated on ${data.fc_updated} | This can change at any time.`;
        }
    } catch (err) {
        console.error('Failed to load ranks.json:', err);
        renderRankError('clan-rank-list', 'Unable to load clan ranks right now.');
        renderRankError('fc-rank-list', 'Unable to load Friends Chat ranks right now.');
    }
}

loadRanks();