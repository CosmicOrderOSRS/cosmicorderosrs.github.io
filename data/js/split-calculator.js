let splitMode = 'even';
let latestSummary = '';

const DEFAULT_PARTICIPANTS = [
    { name: 'Player 1 (MVP)', weightOrPct: '1.5', pct: '40', adj: '0' },
    { name: 'Player 2', weightOrPct: '1', pct: '35', adj: '0' },
    { name: 'Player 3', weightOrPct: '1', pct: '25', adj: '-2m' }
];

function parseOSRSValue(raw) {
    if (raw === null || raw === undefined) return 0;
    const cleaned = raw.toString().trim().toLowerCase().replace(/,/g, '');
    const match = cleaned.match(/^([+-]?[\d.]+)\s*([kmb]?)$/);
    if (!match) return 0;

    let num = parseFloat(match[1]);
    const suffix = match[2];
    if (isNaN(num)) return 0;

    if (suffix === 'k') num *= 1_000;
    if (suffix === 'm') num *= 1_000_000;
    if (suffix === 'b') num *= 1_000_000_000;

    return Math.trunc(num);
}

function formatShortGP(gp) {
    const sign = gp < 0 ? '-' : '';
    const abs = Math.abs(gp);
    if (abs >= 1_000_000_000) return sign + (abs / 1_000_000_000).toFixed(2).replace(/\.00$/, '') + 'B';
    if (abs >= 1_000_000) return sign + (abs / 1_000_000).toFixed(2).replace(/\.00$/, '') + 'M';
    if (abs >= 1_000) return sign + (abs / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
    return sign + abs.toLocaleString();
}

function setDropPreset(preset) {
    document.getElementById('drop-value').value = preset;
    calculateSplit();
}

function syncCofferSelect() {
    const sel = document.getElementById('coffer-pct');
    const customInput = document.getElementById('coffer-custom');
    if (sel.value !== 'custom') {
        customInput.value = sel.value;
    }
    calculateSplit();
}

function syncCofferCustom() {
    const customInput = document.getElementById('coffer-custom');
    const sel = document.getElementById('coffer-pct');
    const val = parseFloat(customInput.value);
    const presets = ['0', '2', '5', '10'];
    if (!isNaN(val) && presets.includes(String(val))) {
        sel.value = String(val);
    } else {
        sel.value = 'custom';
    }
    calculateSplit();
}

function getCofferPercentage() {
    const raw = parseFloat(document.getElementById('coffer-custom').value);
    if (isNaN(raw)) return 0;
    return Math.min(100, Math.max(0, raw));
}

function escapeAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function renderParticipantRows(rowsData) {
    const container = document.getElementById('participant-rows');
    container.innerHTML = '';

    rowsData.forEach((p, idx) => {
        const row = document.createElement('div');
        row.className = 'participant-row';
        row.dataset.weight = String(p.weightOrPct ?? '1');
        row.dataset.pct = String(p.pct ?? '0');

        const valuePlaceholder = splitMode === 'percent' ? '% Share (e.g. 40)' : 'Shares (e.g. 1.5)';
        const valueVal = splitMode === 'percent' ? (p.pct ?? '0') : (p.weightOrPct ?? '1');

        row.innerHTML = `
            <input type="text" class="p-name" value="${escapeAttr(p.name || `Player ${idx + 1}`)}" placeholder="Player name">
            <input type="number" step="any" class="p-alloc" value="${escapeAttr(valueVal)}" placeholder="${valuePlaceholder}">
            <input type="text" class="p-adj" value="${escapeAttr(p.adj || '0')}" placeholder="Adj GP (e.g. -2m)">
            <button type="button" class="remove-row-btn" aria-label="Remove player">✕</button>
        `;

        row.querySelector('.p-name').addEventListener('input', calculateSplit);
        row.querySelector('.p-alloc').addEventListener('input', (e) => {
            syncRowAlloc(e.currentTarget);
            calculateSplit();
        });
        row.querySelector('.p-adj').addEventListener('input', calculateSplit);
        row.querySelector('.remove-row-btn').addEventListener('click', (e) => removeParticipantRow(e.currentTarget));

        container.appendChild(row);
    });
}

function syncRowAlloc(inputEl) {
    const row = inputEl.closest('.participant-row');
    if (!row) return;
    if (splitMode === 'percent') {
        row.dataset.pct = inputEl.value;
    } else if (splitMode === 'shares') {
        row.dataset.weight = inputEl.value;
    }
}

function snapshotParticipants() {
    const rows = [...document.querySelectorAll('#participant-rows .participant-row')];
    return rows.map((row, idx) => {
        const name = row.querySelector('.p-name').value.trim() || `Player ${idx + 1}`;
        const alloc = row.querySelector('.p-alloc').value;
        const adj = row.querySelector('.p-adj').value;
        return {
            name,
            weightOrPct: splitMode === 'shares' ? alloc : (row.dataset.weight ?? '1'),
            pct: splitMode === 'percent' ? alloc : (row.dataset.pct ?? '0'),
            adj
        };
    });
}

function addParticipantRow() {
    const current = snapshotParticipants();
    const nextNum = current.length + 1;
    current.push({
        name: `Player ${nextNum}`,
        weightOrPct: '1',
        pct: '0',
        adj: '0'
    });
    renderParticipantRows(current);
    calculateSplit();
}

function removeParticipantRow(btn) {
    const current = snapshotParticipants();
    if (current.length <= 1) return;
    const rowIndex = [...document.querySelectorAll('#participant-rows .participant-row')].indexOf(btn.closest('.participant-row'));
    current.splice(rowIndex, 1);
    renderParticipantRows(current);
    calculateSplit();
}

function setSplitMode(mode) {
    const previousSnapshot = snapshotParticipants();
    splitMode = mode;

    document.querySelectorAll('.mode-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.mode === mode);
    });

    const evenGroup = document.getElementById('even-players-group');
    const customPanel = document.getElementById('custom-split-panel');
    const evenPayoutRow = document.getElementById('even-payout-row');
    const breakdownList = document.getElementById('custom-breakdown-list');
    const panelTitle = document.getElementById('custom-panel-title');
    const panelHint = document.getElementById('custom-panel-hint');

    if (mode === 'even') {
        evenGroup.hidden = false;
        customPanel.hidden = true;
        evenPayoutRow.hidden = false;
        breakdownList.hidden = true;
    } else {
        evenGroup.hidden = true;
        customPanel.hidden = false;
        evenPayoutRow.hidden = true;
        breakdownList.hidden = false;

        const seedRows = previousSnapshot.length ? previousSnapshot : DEFAULT_PARTICIPANTS;
        if (mode === 'shares') {
            panelTitle.textContent = 'Custom Shares & Deductions';
            panelHint.innerHTML = 'Enter share weights (e.g., <code>1</code> normal, <code>1.5</code> MVP bonus) and optional flat supply/death adjustments (e.g., <code>-2m</code> or <code>+1m</code>).';
        } else {
            panelTitle.textContent = 'Custom Percentage Split & Deductions';
            panelHint.innerHTML = 'Enter each player\'s percentage of the split pot (aim for <code>100%</code> total) plus optional flat GP adjustments (e.g., <code>-2m</code>).';
        }
        renderParticipantRows(seedRows);
    }

    calculateSplit();
}

function calculateSplit() {
    const gross = Math.max(0, parseOSRSValue(document.getElementById('drop-value').value));
    const applyTax = document.getElementById('apply-ge-tax').checked;
    const cofferPct = getCofferPercentage();
    const itemName = document.getElementById('drop-name').value.trim() || 'Clan Drop';

    const tax = applyTax ? Math.min(Math.floor(gross * 0.01), 5_000_000) : 0;
    const afterTax = Math.max(0, gross - tax);
    const cofferCut = Math.floor(afterTax * (cofferPct / 100));
    const netPot = Math.max(0, afterTax - cofferCut);

    document.getElementById('res-gross').textContent = `${gross.toLocaleString()} GP`;
    document.getElementById('res-tax').textContent = tax > 0 ? `-${tax.toLocaleString()} GP` : '0 GP';
    document.getElementById('res-coffer').textContent = cofferCut > 0 ? `-${cofferCut.toLocaleString()} GP (${cofferPct}%)` : '0 GP';
    document.getElementById('res-net').textContent = `${netPot.toLocaleString()} GP`;

    if (splitMode === 'even') {
        const players = Math.max(1, parseInt(document.getElementById('team-size').value, 10) || 1);
        const perPlayer = Math.floor(netPot / players);
        document.getElementById('res-per-player').textContent = `${perPlayer.toLocaleString()} GP (${formatShortGP(perPlayer)})`;

        latestSummary =
            `💰 **Cosmic Order Split — ${itemName}**\n` +
            `• Sold For: ${gross.toLocaleString()} GP (${formatShortGP(gross)})\n` +
            `• After Tax${cofferCut > 0 ? ` & ${cofferPct}% Coffer` : ''}: ${netPot.toLocaleString()} GP\n` +
            `• Split (${players} even ways): **${perPlayer.toLocaleString()} GP (${formatShortGP(perPlayer)}) each**`;
        return;
    }

    const rows = [...document.querySelectorAll('#participant-rows .participant-row')];
    const playersData = rows.map((row, idx) => {
        const name = row.querySelector('.p-name').value.trim() || `Player ${idx + 1}`;
        const allocVal = parseFloat(row.querySelector('.p-alloc').value);
        const adjGp = parseOSRSValue(row.querySelector('.p-adj').value);
        return {
            name,
            alloc: isNaN(allocVal) ? 0 : Math.max(0, allocVal),
            adjGp
        };
    });

    const totalAdj = playersData.reduce((acc, p) => acc + p.adjGp, 0);
    const distributableAfterAdj = netPot - totalAdj;
    const badge = document.getElementById('custom-status-badge');
    const breakdownList = document.getElementById('custom-breakdown-list');

    let payouts = [];

    if (splitMode === 'shares') {
        const totalShares = playersData.reduce((acc, p) => acc + p.alloc, 0);
        badge.textContent = `Total Shares: ${totalShares}`;
        badge.className = `pct-status ${totalShares > 0 ? 'pct-valid' : 'pct-warn'}`;

        payouts = playersData.map(p => {
            const sharePortion = totalShares > 0 ? Math.floor(distributableAfterAdj * (p.alloc / totalShares)) : 0;
            const finalPayout = sharePortion + p.adjGp;
            return {
                name: p.name,
                detail: `${p.alloc} ${p.alloc === 1 ? 'share' : 'shares'}${p.adjGp !== 0 ? ` (${p.adjGp > 0 ? '+' : ''}${formatShortGP(p.adjGp)} adj)` : ''}`,
                amount: finalPayout
            };
        });
    } else {
        const totalPct = playersData.reduce((acc, p) => acc + p.alloc, 0);
        const roundedPct = Math.round(totalPct * 100) / 100;
        badge.textContent = `Total: ${roundedPct}%`;
        badge.className = `pct-status ${Math.abs(roundedPct - 100) < 0.01 ? 'pct-valid' : 'pct-warn'}`;

        payouts = playersData.map(p => {
            const pctPortion = Math.floor(distributableAfterAdj * (p.alloc / 100));
            const finalPayout = pctPortion + p.adjGp;
            return {
                name: p.name,
                detail: `${p.alloc}%${p.adjGp !== 0 ? ` (${p.adjGp > 0 ? '+' : ''}${formatShortGP(p.adjGp)} adj)` : ''}`,
                amount: finalPayout
            };
        });
    }

    breakdownList.innerHTML = payouts.map(item => `
        <div class="breakdown-item">
            <div>
                <strong>${escapeHtml(item.name)}</strong>
                <span class="breakdown-meta"> — ${escapeHtml(item.detail)}</span>
            </div>
            <div class="breakdown-amount">${item.amount.toLocaleString()} GP (${formatShortGP(item.amount)})</div>
        </div>
    `).join('');

    const summaryLines = payouts.map(item =>
        `  - ${item.name} [${item.detail}]: **${item.amount.toLocaleString()} GP (${formatShortGP(item.amount)})**`
    );

    latestSummary =
        `💰 **Cosmic Order Split — ${itemName}**\n` +
        `• Sold For: ${gross.toLocaleString()} GP (${formatShortGP(gross)})\n` +
        `• After Tax${cofferCut > 0 ? ` & ${cofferPct}% Coffer` : ''}: ${netPot.toLocaleString()} GP\n` +
        `• Breakdown:\n${summaryLines.join('\n')}`;
}

function copySplitSummary() {
    const btn = document.getElementById('copy-btn');
    const showFeedback = (label) => {
        btn.textContent = label;
        setTimeout(() => {
            btn.textContent = '📋 Copy Split Breakdown for Discord / CC';
        }, 2500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(latestSummary)
            .then(() => showFeedback('✅ Copied Split Breakdown!'))
            .catch(() => showFeedback('⚠️ Clipboard blocked — copy manually'));
    } else {
        showFeedback('⚠️ Clipboard unavailable');
    }
}

document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.addEventListener('click', () => setSplitMode(tab.dataset.mode));
});
document.getElementById('drop-name').addEventListener('input', calculateSplit);
document.getElementById('drop-value').addEventListener('input', calculateSplit);
document.getElementById('team-size').addEventListener('input', calculateSplit);
document.getElementById('coffer-pct').addEventListener('change', syncCofferSelect);
document.getElementById('coffer-custom').addEventListener('input', syncCofferCustom);
document.getElementById('apply-ge-tax').addEventListener('change', calculateSplit);
document.getElementById('copy-btn').addEventListener('click', copySplitSummary);

document.querySelectorAll('.preset-btn[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => setDropPreset(btn.dataset.preset));
});

const addRowBtn = document.querySelector('.add-row-btn');
if (addRowBtn) {
    addRowBtn.addEventListener('click', addParticipantRow);
}

calculateSplit();