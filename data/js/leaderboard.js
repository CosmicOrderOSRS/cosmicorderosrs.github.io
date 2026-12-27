const WOM_GROUP_ID = 14168;
const CACHE_TTL = 5 * 60 * 1000;

const BOSS_LIST = [
    { metric: 'abyssal_sire', label: 'Abyssal Sire', cat: 'other' },
    { metric: 'alchemical_hydra', label: 'Alchemical Hydra', cat: 'other' },
    { metric: 'amoxliatl', label: 'Amoxliatl', cat: 'other' },
    { metric: 'araxxor', label: 'Araxxor', cat: 'other' },
    { metric: 'artio', label: 'Artio', cat: 'wilderness' },
    { metric: 'barrows_chests', label: 'Barrows Chests', cat: 'minigames' },
    { metric: 'bryophyta', label: 'Bryophyta', cat: 'other' },
    { metric: 'callisto', label: 'Callisto', cat: 'wilderness' },
    { metric: 'calvarion', label: "Calvar'ion", cat: 'wilderness' },
    { metric: 'cerberus', label: 'Cerberus', cat: 'other' },
    { metric: 'chambers_of_xeric', label: 'CoX (Standard)', cat: 'raids' },
    { metric: 'chambers_of_xeric_challenge_mode', label: 'CoX (Challenge Mode)', cat: 'raids' },
    { metric: 'chaos_elemental', label: 'Chaos Elemental', cat: 'wilderness' },
    { metric: 'chaos_fanatic', label: 'Chaos Fanatic', cat: 'wilderness' },
    { metric: 'commander_zilyana', label: 'Commander Zilyana (Saradomin)', cat: 'gwd' },
    { metric: 'corporeal_beast', label: 'Corporeal Beast', cat: 'other' },
    { metric: 'crazy_archaeologist', label: 'Crazy Archaeologist', cat: 'wilderness' },
    { metric: 'dagannoth_prime', label: 'Dagannoth Prime', cat: 'other' },
    { metric: 'dagannoth_rex', label: 'Dagannoth Rex', cat: 'other' },
    { metric: 'dagannoth_supreme', label: 'Dagannoth Supreme', cat: 'other' },
    { metric: 'deranged_archaeologist', label: 'Deranged Archaeologist', cat: 'other' },
    { metric: 'duke_sucellus', label: 'Duke Sucellus', cat: 'dt2' },
    { metric: 'general_graardor', label: 'General Graardor (Bandos)', cat: 'gwd' },
    { metric: 'giant_mole', label: 'Giant Mole', cat: 'other' },
    { metric: 'grotesque_guardians', label: 'Grotesque Guardians', cat: 'other' },
    { metric: 'hespori', label: 'Hespori', cat: 'minigames' },
    { metric: 'kalphite_queen', label: 'Kalphite Queen', cat: 'other' },
    { metric: 'king_black_dragon', label: 'King Black Dragon', cat: 'wilderness' },
    { metric: 'kraken', label: 'Kraken', cat: 'other' },
    { metric: 'kreearra', label: "Kree'arra (Armadyl)", cat: 'gwd' },
    { metric: 'kril_tsutsaroth', label: "K'ril Tsutsaroth (Zamorak)", cat: 'gwd' },
    { metric: 'lunar_chests', label: 'Lunar Chests', cat: 'minigames' },
    { metric: 'mimic', label: 'The Mimic', cat: 'other' },
    { metric: 'nex', label: 'Nex', cat: 'gwd' },
    { metric: 'nightmare', label: 'The Nightmare', cat: 'other' },
    { metric: 'phosanis_nightmare', label: "Phosani's Nightmare", cat: 'other' },
    { metric: 'obor', label: 'Obor', cat: 'other' },
    { metric: 'phantom_muspah', label: 'Phantom Muspah', cat: 'other' },
    { metric: 'sarachnis', label: 'Sarachnis', cat: 'other' },
    { metric: 'scorpia', label: 'Scorpia', cat: 'wilderness' },
    { metric: 'scurrius', label: 'Scurrius', cat: 'other' },
    { metric: 'skotizo', label: 'Skotizo', cat: 'other' },
    { metric: 'sol_heredit', label: 'Sol Heredit', cat: 'minigames' },
    { metric: 'spindel', label: 'Spindel', cat: 'wilderness' },
    { metric: 'tempoross', label: 'Tempoross', cat: 'minigames' },
    { metric: 'the_gauntlet', label: 'The Gauntlet', cat: 'minigames' },
    { metric: 'the_corrupted_gauntlet', label: 'The Corrupted Gauntlet', cat: 'minigames' },
    { metric: 'the_hueycoatl', label: 'The Hueycoatl', cat: 'other' },
    { metric: 'theatre_of_blood', label: 'Theatre of Blood (Standard)', cat: 'raids' },
    { metric: 'theatre_of_blood_hard_mode', label: 'Theatre of Blood (Hard Mode)', cat: 'raids' },
    { metric: 'thermonuclear_smoke_devil', label: 'Thermonuclear Smoke Devil', cat: 'other' },
    { metric: 'tombs_of_amascut', label: 'Tombs of Amascut (Normal)', cat: 'raids' },
    { metric: 'tombs_of_amascut_expert', label: 'Tombs of Amascut (Expert)', cat: 'raids' },
    { metric: 'tzhaar_ket_rak', label: "TzHaar-Ket-Rak's Challenges", cat: 'minigames' },
    { metric: 'tztok_jad', label: 'TzTok-Jad (Fight Caves)', cat: 'minigames' },
    { metric: 'tzkal_zuk', label: 'TzKal-Zuk (Inferno)', cat: 'minigames' },
    { metric: 'vardorvis', label: 'Vardorvis', cat: 'dt2' },
    { metric: 'venenatis', label: 'Venenatis', cat: 'wilderness' },
    { metric: 'vetion', label: "Vet'ion", cat: 'wilderness' },
    { metric: 'vorkath', label: 'Vorkath', cat: 'other' },
    { metric: 'wintertodt', label: 'Wintertodt', cat: 'minigames' },
    { metric: 'zalcano', label: 'Zalcano', cat: 'minigames' },
    { metric: 'zulrah', label: 'Zulrah', cat: 'other' }
];

let currentCategory = 'all';
let currentMetric = BOSS_LIST.find(b => b.metric === 'tombs_of_amascut') ? 'tombs_of_amascut' : BOSS_LIST[0].metric;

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

function formatSyncTime(timestamp, isCached) {
    if (!timestamp) return 'Not synced yet';
    const timeStr = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return isCached ? `Showing cached data (synced ${timeStr})` : `Live from Wise Old Man (synced ${timeStr})`;
}

function setSyncStatus(text) {
    const el = document.getElementById('lb-sync-status');
    if (el) el.textContent = text;
}

function renderBossButtons(filter = '') {
    const container = document.getElementById('boss-buttons');
    if (!container) return;

    const query = filter.toLowerCase().trim();
    const filtered = BOSS_LIST.filter(boss => {
        const matchesCategory = currentCategory === 'all' || boss.cat === currentCategory;
        const matchesQuery = boss.label.toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
    });

    if (!filtered.length) {
        container.innerHTML = `<p style="color: var(--text-muted); text-align: center; width: 100%; padding: 15px;">No bosses found matching "${escapeHtml(filter)}"</p>`;
        return;
    }

    container.innerHTML = filtered.map(boss => `
        <button type="button"
                class="boss-btn ${boss.metric === currentMetric ? 'active' : ''}"
                data-metric="${escapeHtml(boss.metric)}"
                data-label="${escapeHtml(boss.label)}">
            <img src="https://wiseoldman.net/img/metrics/${encodeURIComponent(boss.metric)}.png" alt="${escapeHtml(boss.label)}" onerror="this.style.display='none'">
            <span>${escapeHtml(boss.label)}</span>
        </button>
    `).join('');
}

function filterBossButtons() {
    const searchEl = document.getElementById('boss-search');
    renderBossButtons(searchEl ? searchEl.value : '');
}

function renderLeaderboardTable(entries) {
    const content = document.getElementById('lb-content');
    if (!content) return;

    if (!Array.isArray(entries)) {
        content.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">Unable to display hiscores right now.</p>`;
        return;
    }

    const validEntries = entries.filter(e => e.data && e.data.kills > 0).slice(0, 25);

    if (!validEntries.length) {
        content.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">No ranked kill counts recorded for this boss yet.</p>`;
        return;
    }

    content.innerHTML = `
        <table class="lb-table">
            <thead>
                <tr>
                    <th style="width: 70px;">Rank</th>
                    <th>Player</th>
                    <th>Account Type</th>
                    <th style="text-align: right;">Kill Count</th>
                </tr>
            </thead>
            <tbody>
                ${validEntries.map((entry, idx) => {
                    const rank = idx + 1;
                    const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : '';
                    const medal = rank === 1 ? '🥇 ' : rank === 2 ? '🥈 ' : rank === 3 ? '🥉 ' : `#${rank}`;
                    const playerName = String(entry.player?.displayName ?? 'Unknown');
                    const acctType = escapeHtml(entry.player?.type ? String(entry.player.type).toUpperCase() : 'REGULAR');

                    return `
                        <tr>
                            <td class="${rankClass}">${medal}</td>
                            <td>
                                <a href="https://wiseoldman.net/players/${encodeURIComponent(playerName)}" target="_blank" rel="noopener noreferrer" class="player-link">
                                    ${escapeHtml(playerName)}
                                </a>
                            </td>
                            <td style="font-size: 0.8rem; color: var(--text-muted);">${acctType}</td>
                            <td class="kc-val">${Number(entry.data.kills).toLocaleString()} KC</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

async function loadBossLeaderboard(metric, forceRefresh = false) {
    const content = document.getElementById('lb-content');
    const cacheKey = `wom_lb_top25_${metric}`;
    const cacheTimeKey = `wom_lb_top25_time_${metric}`;
    const now = Date.now();

    const cached = localStorage.getItem(cacheKey);
    const cachedTime = Number(localStorage.getItem(cacheTimeKey));
    const parsedCache = cached ? safeParseJson(cached) : null;

    if (!forceRefresh && parsedCache && cachedTime && (now - cachedTime < CACHE_TTL)) {
        renderLeaderboardTable(parsedCache);
        setSyncStatus(formatSyncTime(cachedTime, true));
        return;
    }

    setSyncStatus('Fetching live data from Wise Old Man...');
    if (content) {
        content.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">Fetching hiscores from Wise Old Man...</p>`;
    }

    try {
        const res = await fetch(`https://api.wiseoldman.net/v2/groups/${WOM_GROUP_ID}/hiscores?metric=${encodeURIComponent(metric)}&limit=30`);
        if (!res.ok) throw new Error('Failed to fetch hiscores');

        const data = await res.json();
        localStorage.setItem(cacheKey, JSON.stringify(data));
        localStorage.setItem(cacheTimeKey, String(now));

        renderLeaderboardTable(data);
        setSyncStatus(formatSyncTime(now, false));
    } catch (err) {
        console.error(err);
        if (parsedCache) {
            renderLeaderboardTable(parsedCache);
            setSyncStatus(`Offline / API error — showing cached data (${new Date(cachedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`);
        } else {
            setSyncStatus('Unable to reach Wise Old Man');
            if (content) {
                content.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">Unable to load hiscores right now. Try again shortly.</p>`;
            }
        }
    }
}

function selectBoss(metric, label) {
    currentMetric = metric;
    const nameEl = document.getElementById('active-boss-name');
    const iconEl = document.getElementById('active-boss-icon');
    if (nameEl) nameEl.textContent = label;
    if (iconEl) iconEl.src = `https://wiseoldman.net/img/metrics/${encodeURIComponent(metric)}.png`;
    filterBossButtons();
    loadBossLeaderboard(metric);
}

const searchInput = document.getElementById('boss-search');
if (searchInput) {
    searchInput.addEventListener('input', filterBossButtons);
}

const chipsContainer = document.getElementById('lb-category-chips');
if (chipsContainer) {
    chipsContainer.addEventListener('click', (event) => {
        const chip = event.target.closest('.lb-chip');
        if (!chip) return;
        currentCategory = chip.dataset.category;
        document.querySelectorAll('.lb-chip').forEach(btn => {
            btn.classList.toggle('active', btn === chip);
        });
        filterBossButtons();
    });
}

const buttonsContainer = document.getElementById('boss-buttons');
if (buttonsContainer) {
    buttonsContainer.addEventListener('click', (event) => {
        const btn = event.target.closest('.boss-btn');
        if (!btn) return;
        selectBoss(btn.dataset.metric, btn.dataset.label);
    });
}

const refreshBtn = document.getElementById('lb-refresh-btn');
if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
        loadBossLeaderboard(currentMetric, true);
    });
}

renderBossButtons();
loadBossLeaderboard(currentMetric);