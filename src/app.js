// =========================================================================
// LOOTY BAY OPS — ROB RUN OVERLAY & COMPANION CLIENT ENGINE
// =========================================================================

(function () {
  const DATA = window.ROBRUN_DATA;
  const api = window.robrunApi;

  const state = {
    opacity: 95,
    alwaysOnTop: true,
    clickThrough: false,
    miniMode: false,
    soundEnabled: true,
    activeTab: 'dashboard',
    activeTimerSub: 'heist',
    activeGuideSub: 'locations',
    selectedLocationId: DATA.LOCATIONS[0].id,
    selectedHeistId: DATA.HEISTS[0].id,

    // Live Steam & Client
    steamPlayers: null,
    steamNews: [],
    clientRunning: false,
    sessionPlaySec: 0,

    // Active Heist Run
    runActive: false,
    runStartMs: null,
    runRole: 'Criminal (Masked)',
    runDistrict: 'Downtown (Bank)',
    runNotoriety: '3',
    runHistory: [], // { id, ts, durationSec, role, district, notoriety, outcome, payout, notes }
    lifetimeJailMins: 0,

    // Bank Drill Prep (Lenny's Barter)
    prepCamPts: 0,
    prepUsbPts: 0,
    prepCashReady: false,

    // Timers & 7-Day Federal Wipe
    timers: [],
    wipeTimestamp: null,

    // Loot & Fence Ledger
    lootSessionStartMs: Date.now(),
    lootDrops: [],   // { id, ts, source, name, qty, unitVal, total }
    lootExpenses: [], // { id, ts, note, cost }

    // Lenny's Tree & Notes & Feed
    checkedLenny: {},
    notes: '',
    feed: []
  };

  let audioCtx = null;
  let saveTimer = null;

  // =========================================================================
  // HELPERS
  // =========================================================================

  function fmtNum(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return Math.round(n).toLocaleString('en-US');
  }

  function fmtCash(n) {
    if (n === null || n === undefined || isNaN(n)) return '$0';
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n);
    if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
    return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
  }

  function fmtDuration(sec) {
    sec = Math.max(0, Math.floor(sec));
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (x) => String(x).padStart(2, '0');
    if (d > 0) return `${d}d ${pad(h)}h ${pad(m)}m`;
    if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
    return `${pad(m)}:${pad(s)}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const box = document.getElementById('toast-container');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function playAlertTone(alarm = false) {
    if (!state.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new Ctx();
      const now = audioCtx.currentTime;
      const freqs = alarm ? [880, 660, 880] : [587.33, 880];
      freqs.forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = alarm ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.12);
        gain.gain.setValueAtTime(0.001, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.25);
      });
    } catch {}
  }

  function addFeed(text, kind = 'info') {
    state.feed.unshift({ id: Date.now() + Math.random(), ts: Date.now(), kind, text });
    if (state.feed.length > 60) state.feed.length = 60;
    renderFeed();
    persist();
  }

  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      api.saveState({
        opacity: state.opacity,
        alwaysOnTop: state.alwaysOnTop,
        soundEnabled: state.soundEnabled,
        runHistory: state.runHistory.slice(0, 80),
        lifetimeJailMins: state.lifetimeJailMins,
        prepCamPts: state.prepCamPts,
        prepUsbPts: state.prepUsbPts,
        prepCashReady: state.prepCashReady,
        timers: state.timers,
        wipeTimestamp: state.wipeTimestamp,
        lootSessionStartMs: state.lootSessionStartMs,
        lootDrops: state.lootDrops.slice(0, 120),
        lootExpenses: state.lootExpenses.slice(0, 80),
        checkedLenny: state.checkedLenny,
        notes: state.notes,
        feed: state.feed.slice(0, 30)
      });
    }, 300);
  }

  async function loadSaved() {
    const s = await api.loadState();
    if (!s) return;
    if (typeof s.opacity === 'number') state.opacity = s.opacity;
    if (typeof s.alwaysOnTop === 'boolean') state.alwaysOnTop = s.alwaysOnTop;
    if (typeof s.soundEnabled === 'boolean') state.soundEnabled = s.soundEnabled;
    if (Array.isArray(s.runHistory)) state.runHistory = s.runHistory;
    if (typeof s.lifetimeJailMins === 'number') state.lifetimeJailMins = s.lifetimeJailMins;
    if (typeof s.prepCamPts === 'number') state.prepCamPts = s.prepCamPts;
    if (typeof s.prepUsbPts === 'number') state.prepUsbPts = s.prepUsbPts;
    if (typeof s.prepCashReady === 'boolean') state.prepCashReady = s.prepCashReady;
    if (Array.isArray(s.timers)) state.timers = s.timers;
    if (s.wipeTimestamp) state.wipeTimestamp = s.wipeTimestamp;
    if (s.lootSessionStartMs) state.lootSessionStartMs = s.lootSessionStartMs;
    if (Array.isArray(s.lootDrops)) state.lootDrops = s.lootDrops;
    if (Array.isArray(s.lootExpenses)) state.lootExpenses = s.lootExpenses;
    if (s.checkedLenny) state.checkedLenny = s.checkedLenny;
    if (typeof s.notes === 'string') state.notes = s.notes;
    if (Array.isArray(s.feed)) state.feed = s.feed;
  }

  // =========================================================================
  // OVERLAY CHROME & NAVIGATION
  // =========================================================================

  function applyOverlayState(ov) {
    state.alwaysOnTop = ov.alwaysOnTop;
    state.clickThrough = ov.clickThrough;
    state.miniMode = ov.miniMode;

    document.getElementById('btn-always-top').classList.toggle('active', state.alwaysOnTop);
    document.getElementById('btn-clickthrough').classList.toggle('active', state.clickThrough);
    document.getElementById('btn-mini-mode').classList.toggle('active', state.miniMode);
    document.getElementById('ghost-banner').classList.toggle('hidden', !state.clickThrough);

    document.getElementById('full-overlay').classList.toggle('hidden', state.miniMode);
    document.getElementById('mini-hud').classList.toggle('hidden', !state.miniMode);
  }

  function switchTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
  }

  function bindChrome() {
    const slider = document.getElementById('opacity-slider');
    slider.value = state.opacity;
    api.setOpacity(state.opacity / 100);
    slider.addEventListener('input', () => {
      state.opacity = Number(slider.value);
      api.setOpacity(state.opacity / 100);
      persist();
    });

    document.getElementById('btn-always-top').addEventListener('click', () => {
      api.setAlwaysOnTop(!state.alwaysOnTop);
      persist();
    });
    document.getElementById('btn-clickthrough').addEventListener('click', () => {
      api.toggleClickThrough();
      showToast(state.clickThrough ? 'Ghost Click-Through OFF' : 'Ghost Click-Through ON — Press Alt+C to regain mouse!');
    });
    document.getElementById('mini-ghost-btn').addEventListener('click', () => api.toggleClickThrough());
    document.getElementById('mini-drill-btn').addEventListener('click', () => startPresetTimer('mini-drill'));
    document.getElementById('btn-mini-mode').addEventListener('click', () => api.toggleMini(true));
    document.getElementById('mini-expand-btn').addEventListener('click', () => api.toggleMini(false));
    document.getElementById('btn-minimize').addEventListener('click', () => api.minimize());
    document.getElementById('btn-hide').addEventListener('click', () => api.hide());
    document.getElementById('btn-close').addEventListener('click', () => api.close());

    api.onOverlayState(applyOverlayState);

    api.onHotkeyAction((msg) => {
      if (msg.action === 'quick-drill') {
        startPresetTimer('mini-drill');
      } else if (msg.action === 'toggle-run') {
        if (!state.runActive) startRun();
        else {
          switchTab('live');
          showToast('Run stopwatch active — choose Extracted, Surrendered, or Wasted!');
        }
      }
    });

    api.onLiveEvent((evt) => {
      const type = String(evt.type || 'ALERT').toUpperCase();
      if (type === 'LOOT') {
        const val = Number(evt.value || 0);
        logLoot(evt.source || 'Live Event', evt.name || 'Stolen Cargo', evt.qty || 1, val, true);
        addFeed(`💎 LIVE HAUL: ${evt.qty || 1}× ${evt.name || 'Cargo'} (${fmtCash(val)})`, 'loot');
        playAlertTone(false);
        return;
      }
      if (type === 'ALARM' || type === 'RAID') {
        addFeed(`🚨 ${type}: ${evt.message || 'Security alarm triggered!'}`, 'alarm');
        playAlertTone(true);
        api.showNotification('🚨 ROB RUN ALARM', evt.message || 'Base or heist alarm triggered!');
        showToast(`🚨 ${evt.message || 'Alarm triggered!'}`);
        return;
      }
      addFeed(`📡 [${type}] ${evt.message || JSON.stringify(evt)}`, 'info');
    });

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll('[data-goto]').forEach(btn => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.goto);
        if (btn.dataset.guideSub) {
          state.activeGuideSub = btn.dataset.guideSub;
          renderGuidesTab();
        }
      });
    });

    document.getElementById('btn-launch-game').addEventListener('click', () => {
      api.openExternal('steam://rungameid/4262460');
      showToast('Launching ROB RUN via Steam...');
    });
    document.getElementById('btn-open-steam-hub').addEventListener('click', () => {
      api.openExternal('https://store.steampowered.com/app/4262460/ROB_RUN/');
    });
    document.getElementById('btn-open-robrun-info').addEventListener('click', () => {
      api.openExternal('https://robrun.info/');
    });
    document.getElementById('btn-sync-steam').addEventListener('click', async () => {
      showToast('Refreshing live ROB RUN Steam data & client status...');
      await Promise.all([refreshSteamLive(), checkClient(), scanInstall()]);
    });
    document.getElementById('btn-test-event').addEventListener('click', () => {
      api.simulateEvent({ type: 'ALARM', message: 'Base Security Panel hack detected in Rivertown!' });
    });
    document.getElementById('btn-clear-feed').addEventListener('click', () => {
      state.feed = [];
      renderFeed();
      persist();
    });
  }

  // =========================================================================
  // LIVE STEAM TELEMETRY & CLIENT DETECTOR
  // =========================================================================

  async function refreshSteamLive() {
    const res = await api.getSteamLive();
    if (!res.ok || !res.data) return;

    state.steamPlayers = res.data.playerCount;
    state.steamNews = res.data.news || [];

    const pText = state.steamPlayers ? `${fmtNum(state.steamPlayers)} online` : 'Steam Live';
    document.getElementById('steam-players-text').textContent = `ROB RUN: ${pText}`;
    document.getElementById('kpi-steam-players').textContent = state.steamPlayers ? fmtNum(state.steamPlayers) : '—';

    const newsEl = document.getElementById('dash-steam-news');
    if (!state.steamNews.length) {
      newsEl.innerHTML = '<div class="empty-state">No recent Steam announcements found.</div>';
    } else {
      newsEl.innerHTML = state.steamNews.slice(0, 4).map(n => `
        <div class="news-item" data-news-url="${escapeHtml(n.url)}">
          <div class="card-header">
            <strong class="gold">${escapeHtml(n.title)}</strong>
            <span class="small muted">${new Date(n.date).toLocaleDateString()}</span>
          </div>
          <p class="small muted" style="margin-top:4px;">${escapeHtml(n.contents.slice(0, 170))}${n.contents.length > 170 ? '...' : ''}</p>
        </div>
      `).join('');
      newsEl.querySelectorAll('[data-news-url]').forEach(el => {
        el.addEventListener('click', () => api.openExternal(el.dataset.newsUrl));
      });
    }
  }

  async function checkClient() {
    const res = await api.detectClient();
    const badge = document.getElementById('client-status-badge');
    const txt = document.getElementById('client-status-text');
    const dot = badge.querySelector('.status-dot');
    const miniDot = document.getElementById('mini-client-dot');

    if (res && res.detected && res.clients.length) {
      state.clientRunning = true;
      badge.className = 'status-badge online';
      dot.className = 'status-dot online';
      miniDot.className = 'status-dot online';
      txt.textContent = `ROB RUN Active (PID ${res.clients[0].pid})`;
    } else {
      state.clientRunning = false;
      badge.className = 'status-badge offline';
      dot.className = 'status-dot offline';
      miniDot.className = 'status-dot offline';
      txt.textContent = 'ROB RUN Not Running';
    }
  }

  async function scanInstall() {
    const info = await api.scanInstall();
    const box = document.getElementById('client-install-info');
    if (info.installed) {
      box.innerHTML = `<span class="green">● Steam Install Found:</span> <code>${escapeHtml(info.installPath)}</code> • Steam Screenshots: <strong>${info.screenshotsCount}</strong>`;
    } else {
      box.innerHTML = `<span class="muted">Steam install path not auto-detected in default C:/D:/E: libraries. Click <strong>Launch ROB RUN (Steam)</strong> anytime — overlay still tracks live process &amp; Steam stats!</span>`;
    }
  }

  // =========================================================================
  // LIVE HEIST RUN STOPWATCH & EXTRACTION TRACKER
  // =========================================================================

  function startRun() {
    state.runActive = true;
    state.runStartMs = Date.now();
    state.runRole = document.getElementById('run-role-select').value;
    state.runDistrict = document.getElementById('run-district-select').value;
    state.runNotoriety = document.getElementById('run-notoriety-select').value;

    document.getElementById('btn-start-run').textContent = '⏱️ Run Active...';
    document.getElementById('btn-start-run').disabled = true;
    document.getElementById('run-finish-bar').classList.remove('hidden');

    addFeed(`🏃 STARTED RUN: ${state.runRole} → ${state.runDistrict} (Notoriety ${state.runNotoriety})`, 'run');
    showToast(`🏃 Live Run started in ${state.runDistrict}!`);
  }

  function finishRun(outcome) {
    if (!state.runActive) return;
    const durationSec = Math.max(1, Math.floor((Date.now() - state.runStartMs) / 1000));
    const payout = Number(document.getElementById('run-payout-input').value) || 0;
    const notes = document.getElementById('run-notes-input').value.trim();

    state.runHistory.unshift({
      id: Date.now(),
      ts: Date.now(),
      durationSec,
      role: state.runRole,
      district: state.runDistrict,
      notoriety: state.runNotoriety,
      outcome,
      payout: outcome === 'EXTRACTED' ? payout : 0,
      notes
    });

    if (outcome === 'EXTRACTED' && payout > 0) {
      logLoot(state.runDistrict, 'Extracted Heist Run Cash/Cargo', 1, payout, true);
    }

    state.runActive = false;
    state.runStartMs = null;
    document.getElementById('btn-start-run').textContent = '▶ Start Run (Alt+R)';
    document.getElementById('btn-start-run').disabled = false;
    document.getElementById('run-finish-bar').classList.add('hidden');
    document.getElementById('run-payout-input').value = '';
    document.getElementById('run-notes-input').value = '';
    document.getElementById('run-stopwatch').textContent = '00:00';
    document.getElementById('mini-run-clock').textContent = 'IDLE';

    const icon = outcome === 'EXTRACTED' ? '✅' : outcome === 'SURRENDERED' ? '🚓' : '💀';
    addFeed(`${icon} RUN ${outcome} [${state.runDistrict}] in ${fmtDuration(durationSec)}${payout > 0 && outcome === 'EXTRACTED' ? ` (+${fmtCash(payout)})` : ''}`, outcome === 'EXTRACTED' ? 'loot' : 'alarm');
    persist();
    renderRuns();
    renderLoot();
    renderKpis();
  }

  function renderRuns() {
    const el = document.getElementById('run-history-list');
    if (!state.runHistory.length) {
      el.innerHTML = '<div class="empty-state">No Looty Bay runs logged yet. Start a live run above or press Alt+R in-game!</div>';
      return;
    }
    el.innerHTML = state.runHistory.slice(0, 40).map(r => {
      const badgeCls = r.outcome === 'EXTRACTED' ? 'green' : r.outcome === 'SURRENDERED' ? 'gold' : 'crimson';
      return `
        <div class="ledger-row ${r.outcome === 'EXTRACTED' && r.payout >= 50000 ? 'rare' : ''}">
          <div>
            <span class="badge ${badgeCls}">${r.outcome}</span>
            <strong>${escapeHtml(r.district)}</strong> <span class="small muted">(${escapeHtml(r.role)} • ⭐${r.notoriety})</span>
            <div class="small muted">${fmtDuration(r.durationSec)} • ${new Date(r.ts).toLocaleTimeString()}${r.notes ? ' — ' + escapeHtml(r.notes) : ''}</div>
          </div>
          <strong class="${r.payout > 0 ? 'green' : 'muted'}">${r.payout > 0 ? '+' + fmtCash(r.payout) : '—'}</strong>
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // BANK DRILL PREP TRACKER
  // =========================================================================

  function renderBankPrep() {
    document.getElementById('prep-cam-val').textContent = `${state.prepCamPts} / 70`;
    document.getElementById('prep-usb-val').textContent = `${state.prepUsbPts} / 12 pts`;
    document.getElementById('prep-cash-check').checked = state.prepCashReady;
  }

  // =========================================================================
  // TIMERS & 7-DAY FEDERAL WIPE COUNTDOWN
  // =========================================================================

  function startTimer(name, durationSec, category = 'custom') {
    const now = Date.now();
    state.timers.push({
      id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category,
      durationSec: Math.max(1, Math.round(durationSec)),
      startedAt: now,
      endsAt: now + Math.round(durationSec) * 1000,
      notified: false
    });
    persist();
    renderTimers();
    showToast(`⏱️ Timer started: ${name} (${fmtDuration(durationSec)})`);
  }

  function startPresetTimer(id) {
    const all = [
      ...DATA.TIMER_PRESETS.heist,
      ...DATA.TIMER_PRESETS.base,
      ...DATA.TIMER_PRESETS.law
    ];
    const p = all.find(x => x.id === id);
    if (p) startTimer(p.name, p.durationSec, p.category);
  }

  function renderTimers() {
    const now = Date.now();
    const sorted = [...state.timers].sort((a, b) => a.endsAt - b.endsAt);

    const navBadge = document.getElementById('nav-timers-badge');
    navBadge.textContent = String(sorted.length);
    navBadge.classList.toggle('hidden', sorted.length === 0);

    const next = sorted.find(t => t.endsAt > now) || sorted[0];
    if (next) {
      const rem = Math.max(0, Math.ceil((next.endsAt - now) / 1000));
      document.getElementById('mini-next-timer').textContent = rem > 0 ? `${next.name.slice(0, 12)} ${fmtDuration(rem)}` : `✅ ${next.name.slice(0, 12)}`;
    } else {
      document.getElementById('mini-next-timer').textContent = 'None';
    }

    const paint = (container, compact) => {
      if (!sorted.length) {
        container.innerHTML = '<div class="empty-state">No active timers. Hit Alt+D for a 60s Mini-Drill timer or pick a preset!</div>';
        return;
      }
      container.innerHTML = sorted.map(t => {
        const rem = Math.max(0, Math.ceil((t.endsAt - now) / 1000));
        const pct = Math.min(100, Math.max(0, ((t.durationSec - rem) / Math.max(1, t.durationSec)) * 100));
        const done = rem <= 0;
        return `
          <div class="timer-row ${done ? 'done' : ''}">
            <div class="timer-row-top">
              <div><strong>${escapeHtml(t.name)}</strong> <span class="badge">${escapeHtml(t.category)}</span></div>
              <div class="inline-actions">
                <span class="timer-countdown">${done ? 'DONE!' : fmtDuration(rem)}</span>
                ${!compact ? `<button class="btn btn-sm btn-ghost" data-t-reset="${t.id}">↻</button>` : ''}
                <button class="btn btn-sm btn-danger" data-t-del="${t.id}">✕</button>
              </div>
            </div>
            <div class="timer-progress"><div class="timer-progress-fill" style="width:${pct.toFixed(1)}%"></div></div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-t-del]').forEach(b => {
        b.addEventListener('click', () => {
          state.timers = state.timers.filter(x => x.id !== b.dataset.tDel);
          persist();
          renderTimers();
        });
      });
      container.querySelectorAll('[data-t-reset]').forEach(b => {
        b.addEventListener('click', () => {
          const t = state.timers.find(x => x.id === b.dataset.tReset);
          if (t) {
            t.startedAt = Date.now();
            t.endsAt = t.startedAt + t.durationSec * 1000;
            t.notified = false;
            persist();
            renderTimers();
          }
        });
      });
    };

    paint(document.getElementById('active-timers-container'), false);
    paint(document.getElementById('dash-active-timers'), true);
  }

  function renderTimerPresets() {
    document.querySelectorAll('[data-timer-sub]').forEach(b => {
      b.classList.toggle('active', b.dataset.timerSub === state.activeTimerSub);
    });
    const list = DATA.TIMER_PRESETS[state.activeTimerSub] || [];
    const view = document.getElementById('timer-presets-view');
    view.innerHTML = `
      <div class="preset-grid">
        ${list.map(p => `
          <div class="preset-card">
            <div>
              <div class="card-header">
                <strong>${escapeHtml(p.name)}</strong>
                <span class="badge gold">${fmtDuration(p.durationSec)}</span>
              </div>
              <p class="small muted" style="margin-top:5px;">${escapeHtml(p.note)}</p>
            </div>
            <button class="btn btn-sm btn-crimson" data-start-p="${p.id}">▶ Start Timer</button>
          </div>
        `).join('')}
      </div>
    `;
    view.querySelectorAll('[data-start-p]').forEach(btn => {
      btn.addEventListener('click', () => startPresetTimer(btn.dataset.startP));
    });
  }

  function tickEverySecond() {
    const now = Date.now();
    let changed = false;

    for (const t of state.timers) {
      if (!t.notified && now >= t.endsAt) {
        t.notified = true;
        changed = true;
        playAlertTone(t.category === 'heist');
        api.showNotification('⏱️ ROB RUN Timer Finished', `${t.name} is DONE!`);
        addFeed(`⏰ TIMER DONE: ${t.name}`, t.category === 'heist' ? 'alarm' : 'info');
        showToast(`⏰ ${t.name} FINISHED!`);
      }
    }
    if (changed) persist();
    renderTimers();

    // Active run stopwatch
    if (state.runActive && state.runStartMs) {
      const elapsed = Math.floor((now - state.runStartMs) / 1000);
      const str = fmtDuration(elapsed);
      document.getElementById('run-stopwatch').textContent = str;
      document.getElementById('mini-run-clock').textContent = str;
    }

    // Playtime tracker if ROB RUN is detected running
    if (state.clientRunning) {
      state.sessionPlaySec += 1;
      document.getElementById('kpi-client-playtime').textContent = `ROB RUN Playtime: ${fmtDuration(state.sessionPlaySec)}`;
    }

    // 7-day Federal Raid Wipe countdown
    const kpiWipe = document.getElementById('kpi-wipe-countdown');
    const badgeWipe = document.getElementById('wipe-timer-badge');
    const miniWipe = document.getElementById('mini-wipe-clock');
    if (state.wipeTimestamp) {
      const remSec = Math.max(0, Math.floor((state.wipeTimestamp - now) / 1000));
      const label = remSec > 0 ? fmtDuration(remSec) : 'WIPE TIME!';
      kpiWipe.textContent = label;
      badgeWipe.textContent = remSec > 0 ? `Wipe in ${label}` : 'FEDERAL RAID WIPE!';
      miniWipe.textContent = label;
    } else {
      kpiWipe.textContent = 'Not Set';
      badgeWipe.textContent = 'Not Scheduled';
      miniWipe.textContent = 'Not Set';
    }
  }

  // =========================================================================
  // LOOT, CARGO & FENCE PROFIT LEDGER
  // =========================================================================

  function logLoot(source, name, qty = 1, unitVal = 0, silent = false) {
    const q = Math.max(1, Number(qty) || 1);
    const u = Math.max(0, Number(unitVal) || 0);
    const total = q * u;
    state.lootDrops.unshift({
      id: Date.now() + Math.random(),
      ts: Date.now(),
      source: source || 'Looty Bay',
      name: name || 'Contraband',
      qty: q,
      unitVal: u,
      total
    });
    persist();
    if (!silent) {
      addFeed(`💰 HAUL [${source}]: ${q}× ${name} (${fmtCash(total)})`, 'loot');
      renderLoot();
      renderKpis();
    }
  }

  function getLootStats() {
    const gross = state.lootDrops.reduce((s, d) => s + d.total, 0);
    const exp = state.lootExpenses.reduce((s, e) => s + e.cost, 0);
    const net = gross - exp;
    const hrs = Math.max(1 / 60, (Date.now() - state.lootSessionStartMs) / 3600000);
    return { gross, exp, net, gpHr: net / hrs, count: state.lootDrops.length };
  }

  function renderLoot() {
    const st = getLootStats();
    document.getElementById('loot-gross').textContent = fmtCash(st.gross);
    document.getElementById('loot-count').textContent = `${fmtNum(st.count)} items logged`;
    document.getElementById('loot-expenses').textContent = fmtCash(st.exp);
    document.getElementById('loot-net').textContent = fmtCash(st.net);
    document.getElementById('loot-net').className = `kpi-value ${st.net >= 0 ? 'green' : 'crimson'}`;
    document.getElementById('loot-gphr').textContent = `${fmtCash(st.gpHr)} / hr`;

    // By source
    const bySrc = {};
    state.lootDrops.forEach(d => {
      if (!bySrc[d.source]) bySrc[d.source] = { total: 0, count: 0 };
      bySrc[d.source].total += d.total;
      bySrc[d.source].count += 1;
    });
    const srcEl = document.getElementById('loot-by-source');
    const entries = Object.entries(bySrc).sort((a, b) => b[1].total - a[1].total);
    srcEl.innerHTML = entries.length ? entries.map(([src, v]) => `
      <div class="ledger-row">
        <div><strong>${escapeHtml(src)}</strong><div class="small muted">${v.count} items</div></div>
        <strong class="gold">${fmtCash(v.total)}</strong>
      </div>
    `).join('') : '<div class="empty-state">Log a heist haul or use Quick-Log above!</div>';

    // Ledger
    const led = document.getElementById('loot-ledger-list');
    led.innerHTML = state.lootDrops.length ? state.lootDrops.slice(0, 60).map(d => `
      <div class="ledger-row ${d.total >= 40000 ? 'rare' : ''}">
        <div>
          <strong>${d.qty > 1 ? `${d.qty}× ` : ''}${escapeHtml(d.name)}</strong>
          <div class="small muted">${escapeHtml(d.source)} • ${new Date(d.ts).toLocaleTimeString()}</div>
        </div>
        <div class="inline-actions">
          <strong class="${d.total >= 40000 ? 'gold' : 'green'}">${fmtCash(d.total)}</strong>
          <button class="btn btn-sm btn-ghost" data-del-loot="${d.id}">✕</button>
        </div>
      </div>
    `).join('') : '<div class="empty-state">No stolen cargo or cash logged yet.</div>';

    led.querySelectorAll('[data-del-loot]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.lootDrops = state.lootDrops.filter(x => String(x.id) !== btn.dataset.delLoot);
        persist();
        renderLoot();
        renderKpis();
      });
    });
  }

  function initQuickLog() {
    const sel = document.getElementById('quicklog-heist-select');
    sel.innerHTML = DATA.HEISTS.map(h => `<option value="${h.id}">${escapeHtml(h.name)}</option>`).join('');
    const renderDrops = () => {
      const h = DATA.HEISTS.find(x => x.id === sel.value) || DATA.HEISTS[0];
      const grid = document.getElementById('quicklog-drops-grid');
      grid.innerHTML = h.quickLoot.map((d, idx) => `
        <button class="quick-drop-btn" data-ql="${idx}">
          <strong>${escapeHtml(d.name)}</strong>
          <span class="small gold">${fmtCash(d.value)} • ${escapeHtml(d.category)}</span>
        </button>
      `).join('');
      grid.querySelectorAll('[data-ql]').forEach(b => {
        b.addEventListener('click', () => {
          const item = h.quickLoot[Number(b.dataset.ql)];
          logLoot(h.name.split('(')[0].trim(), item.name, 1, item.value, false);
          showToast(`Logged ${item.name} (${fmtCash(item.value)})!`);
        });
      });
    };
    sel.addEventListener('change', renderDrops);
    renderDrops();
  }

  // =========================================================================
  // ITEMS, KEYS & VEHICLES DATABASE
  // =========================================================================

  function renderItemsTable() {
    const q = (document.getElementById('item-search-input').value || '').trim().toLowerCase();
    const cat = document.getElementById('item-cat-filter').value;
    const rows = DATA.ITEMS.filter(it => {
      const catOk = cat === 'all' || it.category === cat;
      const qOk = !q || `${it.name} ${it.category} ${it.rarity} ${it.location} ${it.use}`.toLowerCase().includes(q);
      return catOk && qOk;
    });

    const rarityClass = (r) => {
      if (r === 'Mythic' || r === 'Legendary') return 'gold';
      if (r === 'Epic') return 'purple';
      if (r === 'Rare' || r === 'Special') return 'cyan';
      if (r === 'Uncommon') return 'green';
      return '';
    };

    const tbody = document.getElementById('items-table-body');
    tbody.innerHTML = rows.length ? rows.map(it => `
      <tr>
        <td><strong>${escapeHtml(it.name)}</strong></td>
        <td><span class="badge">${escapeHtml(it.category)}</span></td>
        <td><span class="badge ${rarityClass(it.rarity)}">${escapeHtml(it.rarity)}</span></td>
        <td class="small">${escapeHtml(it.location)}</td>
        <td class="small muted">${escapeHtml(it.use)}</td>
      </tr>
    `).join('') : '<tr><td colspan="5" class="empty-state">No ROB RUN items match your filter.</td></tr>';
  }

  // =========================================================================
  // LOOTY BAY & STATE MAP GUIDES + HEIST PLAYBOOKS + SURVIVAL RULES
  // =========================================================================

  function renderGuidesTab() {
    document.querySelectorAll('[data-guide-sub]').forEach(b => {
      b.classList.toggle('active', b.dataset.guideSub === state.activeGuideSub);
    });
    const vp = document.getElementById('guides-viewport');

    if (state.activeGuideSub === 'locations') {
      const loc = DATA.LOCATIONS.find(l => l.id === state.selectedLocationId) || DATA.LOCATIONS[0];
      vp.innerHTML = `
        <div class="guide-grid">
          <div class="card">
            <div class="guide-list-col">
              ${DATA.LOCATIONS.map(l => `
                <button class="guide-list-btn ${l.id === loc.id ? 'active' : ''}" data-loc="${l.id}">
                  <strong>${escapeHtml(l.name)}</strong>
                  <span class="small muted">${escapeHtml(l.layer)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="gold" style="font-size:17px;">🗺️ ${escapeHtml(loc.name)}</h2>
                <div class="small muted">${escapeHtml(loc.layer)} • <span class="crimson">${escapeHtml(loc.tier)}</span></div>
              </div>
            </div>
            <p>${escapeHtml(loc.summary)}</p>

            <div class="guide-detail-section">
              <h3>🎯 Primary Targets &amp; Buildings</h3>
              <ul class="bullet-list">${loc.targets.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
            </div>

            <div class="two-col-grid">
              <div class="guide-detail-section">
                <h3>🔑 Keys, Drills &amp; Tools Needed</h3>
                <ul class="bullet-list">${loc.keysNeeded.map(k => `<li>${escapeHtml(k)}</li>`).join('')}</ul>
              </div>
              <div class="guide-detail-section">
                <h3>🏎️ Escape &amp; Extraction Routes</h3>
                <ul class="bullet-list">${loc.exitsAndRoutes.map(e => `<li>${escapeHtml(e)}</li>`).join('')}</ul>
              </div>
            </div>

            <div class="meta-bar"><strong class="crimson">⚠️ Threat Intel:</strong> ${escapeHtml(loc.dangerNotes)}</div>
          </div>
        </div>
      `;
      vp.querySelectorAll('[data-loc]').forEach(b => {
        b.addEventListener('click', () => {
          state.selectedLocationId = b.dataset.loc;
          renderGuidesTab();
        });
      });
      return;
    }

    if (state.activeGuideSub === 'heists') {
      const h = DATA.HEISTS.find(x => x.id === state.selectedHeistId) || DATA.HEISTS[0];
      vp.innerHTML = `
        <div class="guide-grid">
          <div class="card">
            <div class="guide-list-col">
              ${DATA.HEISTS.map(x => `
                <button class="guide-list-btn ${x.id === h.id ? 'active' : ''}" data-heist="${x.id}">
                  <strong>${escapeHtml(x.name)}</strong>
                  <span class="small muted">${escapeHtml(x.district)} • ${escapeHtml(x.difficulty)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="gold" style="font-size:17px;">🏦 ${escapeHtml(h.name)}</h2>
                <div class="small muted">${escapeHtml(h.district)} • ${escapeHtml(h.difficulty)}</div>
              </div>
              <span class="badge green">${escapeHtml(h.payout)}</span>
            </div>

            <div class="guide-detail-section">
              <h3>🎒 Mandatory Prep &amp; Barter Checklist</h3>
              <ul class="bullet-list">${h.prepChecklist.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
            </div>

            <div class="guide-detail-section">
              <h3>⚔️ Execution Playbook</h3>
              <ul class="bullet-list">${h.steps.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
            </div>
          </div>
        </div>
      `;
      vp.querySelectorAll('[data-heist]').forEach(b => {
        b.addEventListener('click', () => {
          state.selectedHeistId = b.dataset.heist;
          renderGuidesTab();
        });
      });
      return;
    }

    if (state.activeGuideSub === 'survival') {
      vp.innerHTML = `
        <div class="card">
          <div class="card-header"><h2>🚓 Roles, Surrender vs Death &amp; Federal Wipe Rules</h2></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Role / Event</th><th>Risk Profile</th><th>Penalty / Mechanic</th><th>Pro Survival Tip</th></tr>
              </thead>
              <tbody>
                ${DATA.SURVIVAL_RULES.map(r => `
                  <tr>
                    <td><strong class="gold">${escapeHtml(r.role)}</strong></td>
                    <td><span class="badge crimson">${escapeHtml(r.risk)}</span></td>
                    <td>${escapeHtml(r.deathPenalty)}</td>
                    <td class="small green">${escapeHtml(r.tip)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }
  }

  // =========================================================================
  // BASE DEFENSE & DECODER RAID CALCULATOR + GROW ROOM ESTIMATOR
  // =========================================================================

  function initCalculators() {
    const sel = document.getElementById('calc-building-select');
    sel.innerHTML = DATA.BASE_BUILDINGS.map(b => `<option value="${b.id}">${escapeHtml(b.name)} (Base Def: ${b.baseDef}, Max ${b.fuseSlots} fuse slots)</option>`).join('');

    const recalcRaid = () => {
      const b = DATA.BASE_BUILDINGS.find(x => x.id === sel.value) || DATA.BASE_BUILDINGS[0];
      const f1 = Math.max(0, Number(document.getElementById('fuse-t1').value) || 0);
      const f2 = Math.max(0, Number(document.getElementById('fuse-t2').value) || 0);
      const f3 = Math.max(0, Number(document.getElementById('fuse-t3').value) || 0);
      const f4 = Math.max(0, Number(document.getElementById('fuse-t4').value) || 0);
      const totalFuses = f1 + f2 + f3 + f4;
      const fuseDef = f1 * 1 + f2 * 3 + f3 * 5 + f4 * 7;
      const totalDef = b.baseDef + fuseDef;

      document.getElementById('calc-building-note').textContent = b.note;
      document.getElementById('calc-total-def-badge').textContent = `Total Def: ${totalDef} pts (${b.baseDef} base + ${fuseDef} fuses)`;

      const warnEl = document.getElementById('fuse-slot-warning');
      if (totalFuses > b.fuseSlots) {
        warnEl.innerHTML = `<span class="crimson">⚠️ Warning: ${totalFuses} fuses entered exceeds ${b.name}'s typical ${b.fuseSlots} panel slots!</span>`;
      } else {
        warnEl.innerHTML = `<span class="muted">Panel Slots Used: <strong>${totalFuses} / ${b.fuseSlots}</strong></span>`;
      }

      document.getElementById('decoder-results-list').innerHTML = DATA.DECODER_TIERS.map(d => {
        const needed = Math.ceil(totalDef / d.power);
        const estCost = needed * d.estCost;
        return `
          <div class="calc-method-row">
            <div>
              <strong>${escapeHtml(d.name)}</strong>
              <div class="small muted">Power: ${d.power} def pts/decoder • Est. ${fmtCash(d.estCost)} each</div>
            </div>
            <div style="text-align:right;">
              <strong class="crimson" style="font-size:15px;">${needed} Decoders</strong>
              <div class="small gold">~${fmtCash(estCost)} total</div>
            </div>
          </div>
        `;
      }).join('');
    };

    const recalcGrow = () => {
      const tables = Math.max(1, Number(document.getElementById('grow-tables').value) || 1);
      const cycleMin = Math.max(5, Number(document.getElementById('grow-cycle-min').value) || 20);
      const pkgVal = Math.max(500, Number(document.getElementById('grow-pkg-val').value) || 12000);
      const hrsDay = Math.max(1, Number(document.getElementById('grow-hours-day').value) || 4);

      const perHarvest = tables * pkgVal;
      const perHour = perHarvest * (60 / cycleMin);
      const perDay = perHour * hrsDay;
      const perWipe = perDay * 6; // ~6 active production days per 7-day wipe

      document.getElementById('grow-hr-badge').textContent = `${fmtCash(perHour)} / hr`;
      document.getElementById('grow-results-box').innerHTML = `
        <div>Per Harvest (${cycleMin}m): <strong class="gold">${fmtCash(perHarvest)}</strong> (${tables} packages)</div>
        <div>Hourly Passive Income: <strong class="green">${fmtCash(perHour)} / hr</strong></div>
        <div>Daily Income (${hrsDay}h active): <strong class="cyan">${fmtCash(perDay)} / day</strong></div>
        <div>6-Day Wipe Potential: <strong class="gold">${fmtCash(perWipe)}</strong></div>
      `;
    };

    sel.addEventListener('change', recalcRaid);
    ['fuse-t1', 'fuse-t2', 'fuse-t3', 'fuse-t4'].forEach(id => document.getElementById(id).addEventListener('input', recalcRaid));
    ['grow-tables', 'grow-cycle-min', 'grow-pkg-val', 'grow-hours-day'].forEach(id => document.getElementById(id).addEventListener('input', recalcGrow));

    document.getElementById('btn-start-grow-from-calc').addEventListener('click', () => {
      const mins = Math.max(5, Number(document.getElementById('grow-cycle-min').value) || 20);
      startTimer(`Grow Room Harvest (${mins}m)`, mins * 60, 'base');
    });

    recalcRaid();
    recalcGrow();
  }

  // =========================================================================
  // LENNY'S TREE & NOTES
  // =========================================================================

  function renderLenny() {
    const done = DATA.LENNY_MILESTONES.filter(m => state.checkedLenny[m.id]).length;
    document.getElementById('lenny-progress-badge').textContent = `${done} / ${DATA.LENNY_MILESTONES.length}`;

    const list = document.getElementById('lenny-milestones-list');
    list.innerHTML = DATA.LENNY_MILESTONES.map(m => `
      <label class="check-row ${state.checkedLenny[m.id] ? 'checked' : ''}">
        <input type="checkbox" data-lm="${m.id}" ${state.checkedLenny[m.id] ? 'checked' : ''} />
        <div>
          <strong>${escapeHtml(m.name)}</strong> <span class="badge gold">${escapeHtml(m.tier)}</span>
          <div class="small muted">${escapeHtml(m.detail)}</div>
        </div>
      </label>
    `).join('');

    list.querySelectorAll('[data-lm]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.checkedLenny[cb.dataset.lm] = cb.checked;
        persist();
        renderLenny();
      });
    });
  }

  // =========================================================================
  // DASHBOARD KPIS & FEED
  // =========================================================================

  function renderKpis() {
    const st = getLootStats();
    document.getElementById('kpi-net-profit').textContent = fmtCash(st.net);
    document.getElementById('kpi-profit-rate').textContent = `${fmtCash(st.gpHr)}/hr • ${fmtNum(st.count)} drops logged`;
    document.getElementById('mini-loot-cash').textContent = fmtCash(st.net);

    const ext = state.runHistory.filter(r => r.outcome === 'EXTRACTED').length;
    const sur = state.runHistory.filter(r => r.outcome === 'SURRENDERED').length;
    const wst = state.runHistory.filter(r => r.outcome === 'WASTED').length;
    const total = state.runHistory.length;
    document.getElementById('kpi-extract-rate').textContent = total > 0 ? `${Math.round((ext / total) * 100)}%` : '—';
    document.getElementById('kpi-runs-summary').textContent = `${ext} Extracted • ${sur} Surrendered • ${wst} Wasted`;
  }

  function renderFeed() {
    const el = document.getElementById('live-activity-feed');
    el.innerHTML = state.feed.length ? state.feed.slice(0, 25).map(f => `
      <div class="feed-item ${escapeHtml(f.kind)}">
        <span>${escapeHtml(f.text)}</span>
        <span class="feed-time">${new Date(f.ts).toLocaleTimeString()}</span>
      </div>
    `).join('') : '<div class="empty-state">Waiting for live heist runs, drill timers, loot logs, or squad webhook alerts.</div>';
  }

  // =========================================================================
  // BINDINGS & BOOTSTRAP
  // =========================================================================

  function bindAll() {
    // Quick timers on dashboard
    document.querySelectorAll('[data-quick-timer]').forEach(b => {
      b.addEventListener('click', () => startPresetTimer(b.dataset.quickTimer));
    });

    // Bank Drill Prep controls
    document.querySelectorAll('[data-cam-delta]').forEach(b => {
      b.addEventListener('click', () => {
        state.prepCamPts = Math.max(0, Math.min(70, state.prepCamPts + Number(b.dataset.camDelta)));
        renderBankPrep();
        persist();
      });
    });
    document.querySelectorAll('[data-usb-delta]').forEach(b => {
      b.addEventListener('click', () => {
        state.prepUsbPts = Math.max(0, Math.min(12, state.prepUsbPts + Number(b.dataset.usbDelta)));
        renderBankPrep();
        persist();
      });
    });
    document.getElementById('prep-cash-check').addEventListener('change', (e) => {
      state.prepCashReady = e.target.checked;
      persist();
    });

    // Live Run controls
    document.getElementById('btn-start-run').addEventListener('click', startRun);
    document.getElementById('btn-finish-extract').addEventListener('click', () => finishRun('EXTRACTED'));
    document.getElementById('btn-finish-surrender').addEventListener('click', () => finishRun('SURRENDERED'));
    document.getElementById('btn-finish-wasted').addEventListener('click', () => finishRun('WASTED'));
    document.getElementById('btn-clear-runs').addEventListener('click', () => {
      state.runHistory = [];
      persist();
      renderRuns();
      renderKpis();
    });
    document.getElementById('btn-rescan-client').addEventListener('click', () => { checkClient(); scanInstall(); });
    document.getElementById('btn-copy-webhook').addEventListener('click', () => {
      navigator.clipboard.writeText('http://127.0.0.1:47399/event');
      showToast('Copied Live Event URL: http://127.0.0.1:47399/event');
    });

    const jailIn = document.getElementById('jail-mins-input');
    jailIn.value = state.lifetimeJailMins;
    jailIn.addEventListener('input', () => {
      state.lifetimeJailMins = Math.max(0, Number(jailIn.value) || 0);
      persist();
    });
    document.getElementById('btn-add-jail-10').addEventListener('click', () => {
      state.lifetimeJailMins += 10;
      jailIn.value = state.lifetimeJailMins;
      persist();
      showToast(`Added +10m to lifetime Jail Time (${state.lifetimeJailMins}m total)`);
    });

    // Timers & Wipe controls
    document.getElementById('timer-sound-toggle').checked = state.soundEnabled;
    document.getElementById('timer-sound-toggle').addEventListener('change', (e) => {
      state.soundEnabled = e.target.checked;
      persist();
    });
    document.getElementById('btn-clear-done-timers').addEventListener('click', () => {
      const now = Date.now();
      state.timers = state.timers.filter(t => t.endsAt > now);
      persist();
      renderTimers();
    });
    document.getElementById('custom-timer-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('custom-timer-name').value.trim();
      const secs = Number(document.getElementById('custom-timer-secs').value);
      if (!name || secs <= 0) return;
      startTimer(name, secs, 'custom');
      document.getElementById('custom-timer-name').value = '';
    });
    document.querySelectorAll('[data-timer-sub]').forEach(b => {
      b.addEventListener('click', () => {
        state.activeTimerSub = b.dataset.timerSub;
        renderTimerPresets();
      });
    });

    document.getElementById('btn-save-wipe').addEventListener('click', () => {
      const v = document.getElementById('wipe-datetime-input').value;
      if (!v) return showToast('Select a date and time for your server wipe.');
      state.wipeTimestamp = new Date(v).getTime();
      persist();
      showToast('7-Day Federal Raid Wipe timer updated!');
    });
    document.getElementById('btn-wipe-7d').addEventListener('click', () => {
      state.wipeTimestamp = Date.now() + 7 * 24 * 3600 * 1000;
      persist();
      showToast('Set Federal Wipe countdown to +7 days from now!');
    });

    // Loot controls
    document.getElementById('btn-log-loot').addEventListener('click', () => {
      const src = document.getElementById('loot-source-input').value.trim() || 'Looty Bay';
      const name = document.getElementById('loot-name-input').value.trim();
      const qty = Number(document.getElementById('loot-qty-input').value) || 1;
      const val = Number(document.getElementById('loot-val-input').value) || 0;
      if (!name) return showToast('Enter an item or cargo name to log.');
      logLoot(src, name, qty, val, false);
      document.getElementById('loot-name-input').value = '';
    });
    document.getElementById('btn-log-exp').addEventListener('click', () => {
      const note = document.getElementById('exp-note-input').value.trim() || 'Heist Gear';
      const cost = Number(document.getElementById('exp-cost-input').value) || 0;
      if (cost <= 0) return showToast('Enter a valid expense cost.');
      state.lootExpenses.unshift({ id: Date.now(), ts: Date.now(), note, cost });
      document.getElementById('exp-note-input').value = '';
      document.getElementById('exp-cost-input').value = '';
      persist();
      renderLoot();
      renderKpis();
      showToast(`Logged expense: -${fmtCash(cost)} (${note})`);
    });
    document.getElementById('btn-reset-loot').addEventListener('click', () => {
      state.lootDrops = [];
      state.lootExpenses = [];
      state.lootSessionStartMs = Date.now();
      persist();
      renderLoot();
      renderKpis();
      showToast('Session loot ledger reset.');
    });
    document.getElementById('btn-export-loot').addEventListener('click', () => {
      const rows = [['Timestamp', 'Source', 'Item', 'Qty', 'UnitValue', 'TotalValue']];
      state.lootDrops.forEach(d => rows.push([new Date(d.ts).toISOString(), d.source, d.name, d.qty, d.unitVal, d.total]));
      const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `robrun-loot-session-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported ROB RUN loot ledger to CSV!');
    });

    // Items filter
    document.getElementById('item-search-input').addEventListener('input', renderItemsTable);
    document.getElementById('item-cat-filter').addEventListener('change', renderItemsTable);

    // Guides subtabs
    document.querySelectorAll('[data-guide-sub]').forEach(b => {
      b.addEventListener('click', () => {
        state.activeGuideSub = b.dataset.guideSub;
        renderGuidesTab();
      });
    });

    // Lenny & Notes
    document.getElementById('btn-reset-lenny').addEventListener('click', () => {
      state.checkedLenny = {};
      persist();
      renderLenny();
      showToast('Reset Lenny\'s Tree checklist for a fresh 7-day wipe!');
    });
    const ta = document.getElementById('personal-notes');
    ta.value = state.notes || '';
    ta.addEventListener('input', () => {
      state.notes = ta.value;
      document.getElementById('notes-saved-indicator').textContent = 'Saving...';
      persist();
      setTimeout(() => { document.getElementById('notes-saved-indicator').textContent = 'Auto-saved'; }, 400);
    });
  }

  async function bootstrap() {
    await loadSaved();
    bindChrome();
    bindAll();
    initQuickLog();
    initCalculators();

    renderBankPrep();
    renderRuns();
    renderTimers();
    renderTimerPresets();
    renderLoot();
    renderItemsTable();
    renderGuidesTab();
    renderLenny();
    renderFeed();
    renderKpis();

    const ov = await api.getWindowState();
    applyOverlayState(ov);

    tickEverySecond();
    setInterval(tickEverySecond, 1000);
    setInterval(checkClient, 8000);
    setInterval(refreshSteamLive, 90000);

    checkClient();
    scanInstall();
    refreshSteamLive();
  }

  bootstrap();
})();
