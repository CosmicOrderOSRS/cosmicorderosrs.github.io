const WOM_GROUP_ID = 14168;
const groupLink = document.getElementById('wom-group-link');
if (groupLink) {
    groupLink.href = `https://wiseoldman.net/groups/${WOM_GROUP_ID}`;
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function safeParseJson(raw) {
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function renderCompetitions(competitions) {
    const container = document.getElementById('wom-competitions');
    if (!container) return;

    if (!Array.isArray(competitions)) {
        container.innerHTML = `
            <div class="comp-card" style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">
                Unable to display competitions right now.
            </div>`;
        return;
    }

    const now = new Date();
    const activeComps = competitions.filter(comp => new Date(comp.endsAt) > now);

    if (activeComps.length === 0) {
        container.innerHTML = `
            <div class="comp-card" style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">
                No active or upcoming competitions at the moment. Check back soon!
            </div>`;
        return;
    }

    container.innerHTML = activeComps.map(comp => {
        const startsAt = new Date(comp.startsAt);
        const endsAt = new Date(comp.endsAt);
        const isOngoing = now >= startsAt && now <= endsAt;

        const statusBadge = isOngoing
            ? `<span class="comp-badge badge-active">Live Now</span>`
            : `<span class="comp-badge badge-upcoming">Upcoming</span>`;

        const dateText = isOngoing
            ? `Ends: ${endsAt.toLocaleDateString()} at ${endsAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
            : `Starts: ${startsAt.toLocaleDateString()} at ${startsAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

        const metricSlug = encodeURIComponent(String(comp.metric ?? ''));
        const metricName = escapeHtml(comp.metric ? String(comp.metric).replace(/_/g, ' ').toUpperCase() : 'EVENT');
        const iconUrl = `https://wiseoldman.net/img/metrics/${metricSlug}.png`;
        const compUrl = `https://wiseoldman.net/competitions/${encodeURIComponent(String(comp.id ?? ''))}`;
        const title = escapeHtml(comp.title ?? 'Competition');
        const participants = Number(comp.participantCount) || 0;

        return `
            <div class="comp-card">
                <div>
                    <div class="comp-card-top">
                        <a href="${compUrl}" target="_blank" rel="noopener noreferrer" class="comp-title">${title}</a>
                        ${statusBadge}
                    </div>
                    <div class="comp-meta">
                        <img src="${iconUrl}" alt="${metricName}" class="comp-icon" onerror="this.style.display='none'">
                        <div class="comp-details">
                            <strong>${metricName}</strong>
                            <span>${participants.toLocaleString()} Participants</span>
                            <span style="margin-top: 4px; font-size: 0.8rem; color: var(--gold-glow);">${escapeHtml(dateText)}</span>
                        </div>
                    </div>
                </div>
                <a href="${compUrl}" target="_blank" rel="noopener noreferrer" class="btn-wom" style="margin-top: 10px;">
                    View Leaderboard ➔
                </a>
            </div>
        `;
    }).join('');
}

async function fetchWOMCompetitions() {
    const container = document.getElementById('wom-competitions');
    const CACHE_KEY = 'wom_comps_cache';
    const CACHE_TIME_KEY = 'wom_comps_time';
    const CACHE_TTL = 5 * 60 * 1000;

    const cachedData = localStorage.getItem(CACHE_KEY);
    const cachedTime = Number(localStorage.getItem(CACHE_TIME_KEY));
    const now = Date.now();
    const parsedCache = cachedData ? safeParseJson(cachedData) : null;

    if (parsedCache && cachedTime && (now - cachedTime < CACHE_TTL)) {
        renderCompetitions(parsedCache);
        return;
    }

    try {
        const response = await fetch(`https://api.wiseoldman.net/v2/groups/${WOM_GROUP_ID}/competitions`);
        if (!response.ok) throw new Error('Network error fetching competitions');

        const competitions = await response.json();
        localStorage.setItem(CACHE_KEY, JSON.stringify(competitions));
        localStorage.setItem(CACHE_TIME_KEY, String(now));

        renderCompetitions(competitions);
    } catch (err) {
        console.error(err);
        if (parsedCache) {
            renderCompetitions(parsedCache);
        } else if (container) {
            container.innerHTML = `
                <div class="comp-card" style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">
                    Unable to load competitions from Wise Old Man right now.
                </div>`;
        }
    }
}

fetchWOMCompetitions();