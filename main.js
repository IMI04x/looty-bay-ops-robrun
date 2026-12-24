const {
  app,
  BrowserWindow,
  ipcMain,
  globalShortcut,
  Tray,
  Menu,
  nativeImage,
  shell,
  Notification,
  screen
} = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { exec } = require('child_process');

const STEAM_APP_ID = '4262460';
const WEBHOOK_PORT = 47399;
const USER_AGENT = 'LootyBayOps/1.0 (ROB RUN Desktop Overlay)';

let mainWindow = null;
let tray = null;
let webhookServer = null;
let isClickThrough = false;
let isMiniMode = false;
let savedFullBounds = { width: 1200, height: 790 };

function getStatePath() {
  const dir = app.getPath('userData');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'robrun-ops-state.json');
}

function loadStateFile() {
  try {
    const p = getStatePath();
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (err) {
    console.error('State load error:', err);
  }
  return {};
}

function saveStateFile(data) {
  try {
    const p = getStatePath();
    fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
    return { ok: true };
  } catch (err) {
    console.error('State save error:', err);
    return { ok: false, error: err.message };
  }
}

function createTrayIcon() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="7" fill="#101216"/>
      <rect x="2" y="2" width="28" height="28" rx="6" fill="none" stroke="#ff3b5c" stroke-width="2"/>
      <text x="16" y="21" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#f5c542">RR</text>
    </svg>
  `.trim();
  return nativeImage.createFromDataURL('data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'));
}

function getOverlayState() {
  return {
    alwaysOnTop: mainWindow ? mainWindow.isAlwaysOnTop() : true,
    clickThrough: isClickThrough,
    miniMode: isMiniMode,
    visible: mainWindow ? mainWindow.isVisible() : false,
    webhookPort: WEBHOOK_PORT
  };
}

function createWindow() {
  const saved = loadStateFile();
  const winOpts = saved.windowBounds || { width: 1200, height: 790 };
  savedFullBounds = { width: winOpts.width || 1200, height: winOpts.height || 790 };

  mainWindow = new BrowserWindow({
    width: savedFullBounds.width,
    height: savedFullBounds.height,
    x: winOpts.x,
    y: winOpts.y,
    minWidth: 380,
    minHeight: 64,
    frame: false,
    transparent: true,
    alwaysOnTop: saved.alwaysOnTop !== undefined ? saved.alwaysOnTop : true,
    resizable: true,
    backgroundColor: '#00000000',
    icon: createTrayIcon(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.setAlwaysOnTop(saved.alwaysOnTop !== undefined ? saved.alwaysOnTop : true, 'screen-saver');
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('resize', () => {
    if (!isMiniMode && mainWindow && !mainWindow.isDestroyed()) {
      const b = mainWindow.getBounds();
      savedFullBounds = { width: b.width, height: b.height };
    }
  });

  mainWindow.on('close', () => {
    if (mainWindow && !mainWindow.isDestroyed() && !isMiniMode) {
      const st = loadStateFile();
      st.windowBounds = mainWindow.getBounds();
      saveStateFile(st);
    }
  });
}

function toggleVisibility() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isVisible()) mainWindow.hide();
  else {
    mainWindow.show();
    if (!isClickThrough) mainWindow.focus();
  }
  mainWindow.webContents.send('overlay-state', getOverlayState());
}

function toggleClickThrough(forceVal) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  isClickThrough = typeof forceVal === 'boolean' ? forceVal : !isClickThrough;
  mainWindow.setIgnoreMouseEvents(isClickThrough, { forward: true });
  mainWindow.webContents.send('overlay-state', getOverlayState());
}

function toggleMiniMode(forceVal) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const next = typeof forceVal === 'boolean' ? forceVal : !isMiniMode;
  if (next === isMiniMode) return;

  const bounds = mainWindow.getBounds();
  if (next) {
    savedFullBounds = { width: bounds.width, height: bounds.height, x: bounds.x, y: bounds.y };
    isMiniMode = true;
    mainWindow.setMinimumSize(440, 62);
    mainWindow.setSize(820, 68, true);
  } else {
    isMiniMode = false;
    mainWindow.setMinimumSize(780, 520);
    const display = screen.getDisplayNearestPoint({ x: bounds.x, y: bounds.y });
    const w = Math.min(savedFullBounds.width || 1200, display.workAreaSize.width - 40);
    const h = Math.min(savedFullBounds.height || 790, display.workAreaSize.height - 40);
    mainWindow.setSize(w, h, true);
  }
  mainWindow.webContents.send('overlay-state', getOverlayState());
}

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('Looty Bay Ops — ROB RUN Overlay');

  const updateMenu = () => {
    const menu = Menu.buildFromTemplate([
      { label: 'Show / Hide Overlay (Alt+O)', click: () => toggleVisibility() },
      { label: isClickThrough ? 'Disable Ghost Click-Through (Alt+C)' : 'Enable Ghost Click-Through (Alt+C)', click: () => toggleClickThrough() },
      { label: isMiniMode ? 'Expand Full Overlay (Alt+M)' : 'Switch to Mini HUD (Alt+M)', click: () => toggleMiniMode() },
      { type: 'separator' },
      {
        label: 'Start / Quick Drill Timer 60s (Alt+D)',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('hotkey-action', { action: 'quick-drill' });
          }
        }
      },
      { type: 'separator' },
      { label: 'Quit Looty Bay Ops', click: () => app.quit() }
    ]);
    tray.setContextMenu(menu);
  };

  tray.on('click', () => toggleVisibility());
  tray.on('right-click', () => updateMenu());
  updateMenu();
}

function registerHotkeys() {
  try {
    globalShortcut.register('Alt+O', () => toggleVisibility());
    globalShortcut.register('Alt+C', () => toggleClickThrough());
    globalShortcut.register('Alt+M', () => toggleMiniMode());
    globalShortcut.register('Alt+D', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('hotkey-action', { action: 'quick-drill' });
      }
    });
    globalShortcut.register('Alt+R', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('hotkey-action', { action: 'toggle-run' });
      }
    });
  } catch (err) {
    console.error('Hotkey error:', err);
  }
}

// =========================================================================
// LIVE STEAM API FOR ROB RUN (APP ID 4262460)
// =========================================================================

async function fetchJson(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

async function getSteamLiveStatus() {
  const [playersRes, newsRes] = await Promise.allSettled([
    fetchJson(`https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${STEAM_APP_ID}`),
    fetchJson(`https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${STEAM_APP_ID}&count=6&maxlength=360`)
  ]);

  const playerCount = playersRes.status === 'fulfilled' && playersRes.value?.response?.player_count
    ? playersRes.value.response.player_count
    : null;

  const news = newsRes.status === 'fulfilled' && Array.isArray(newsRes.value?.appnews?.newsitems)
    ? newsRes.value.appnews.newsitems.map(n => ({
      gid: n.gid,
      title: n.title,
      author: n.author || 'Kefir',
      date: n.date * 1000,
      url: n.url,
      contents: (n.contents || '').replace(/<[^>]+>/g, '').replace(/\[[^\]]+\]/g, '').trim()
    }))
    : [];

  return {
    appId: STEAM_APP_ID,
    playerCount,
    news,
    fetchedAt: Date.now()
  };
}

// =========================================================================
// LIVE ROB RUN CLIENT PROCESS DETECTOR & STEAM SCREENSHOT SCANNER
// =========================================================================

function detectRobRunClient() {
  return new Promise((resolve) => {
    const cmd = 'powershell -NoProfile -Command "Get-Process | Where-Object { $_.MainWindowTitle -match \'ROB RUN|RobRun|Looty\' -or $_.ProcessName -match \'ROBRUN|RobRun|Rob_Run\' } | Select-Object ProcessName, MainWindowTitle, Id, StartTime | ConvertTo-Json -Compress"';
    exec(cmd, { timeout: 4000 }, (err, stdout) => {
      if (err || !stdout || !stdout.trim()) {
        return resolve({ detected: false, clients: [] });
      }
      try {
        const parsed = JSON.parse(stdout.trim());
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const clients = arr.map(c => ({
          processName: c.ProcessName || '',
          title: c.MainWindowTitle || 'ROB RUN',
          pid: c.Id || 0
        }));
        resolve({ detected: clients.length > 0, clients });
      } catch {
        resolve({ detected: false, clients: [] });
      }
    });
  });
}

function scanSteamRobRunInstall() {
  const candidates = [
    'C:\\Program Files (x86)\\Steam\\steamapps\\common\\ROB RUN',
    'C:\\Program Files\\Steam\\steamapps\\common\\ROB RUN',
    'D:\\SteamLibrary\\steamapps\\common\\ROB RUN',
    'E:\\SteamLibrary\\steamapps\\common\\ROB RUN'
  ];
  const foundDir = candidates.find(p => fs.existsSync(p)) || null;

  // Check Steam screenshots for AppID 4262460
  let screenshotsCount = 0;
  const userdataDir = 'C:\\Program Files (x86)\\Steam\\userdata';
  try {
    if (fs.existsSync(userdataDir)) {
      for (const uid of fs.readdirSync(userdataDir)) {
        const ssDir = path.join(userdataDir, uid, '760', 'remote', STEAM_APP_ID, 'screenshots');
        if (fs.existsSync(ssDir)) {
          screenshotsCount += fs.readdirSync(ssDir).filter(f => /\.(jpg|jpeg|png)$/i.test(f)).length;
        }
      }
    }
  } catch {
    // Ignore permission errors
  }

  return {
    installed: Boolean(foundDir),
    installPath: foundDir,
    screenshotsCount
  };
}

// =========================================================================
// LIVE LOCAL SQUAD / EVENT WEBHOOK SERVER (127.0.0.1:47399/event)
// =========================================================================

function startWebhookServer() {
  if (webhookServer) return;
  webhookServer = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      return res.end();
    }

    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ status: 'ok', app: 'Looty Bay Ops (ROB RUN)', appId: STEAM_APP_ID, port: WEBHOOK_PORT }));
    }

    if (req.method === 'POST' && (req.url === '/event' || req.url === '/webhook')) {
      const chunks = [];
      req.on('data', c => chunks.push(c));
      req.on('end', () => {
        try {
          const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('live-event', { timestamp: Date.now(), ...payload });
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ received: true }));
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ received: false, error: 'Invalid JSON' }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end('Not Found');
  });

  webhookServer.on('error', (err) => console.error('Webhook server error:', err.message));
  webhookServer.listen(WEBHOOK_PORT, '127.0.0.1', () => {
    console.log(`Looty Bay Ops live listener on http://127.0.0.1:${WEBHOOK_PORT}/event`);
  });
}

// =========================================================================
// IPC REGISTRATION
// =========================================================================

function registerIpc() {
  ipcMain.handle('state:load', () => loadStateFile());
  ipcMain.handle('state:save', (_e, data) => saveStateFile(data));

  ipcMain.handle('window:get-state', () => getOverlayState());
  ipcMain.handle('window:minimize', () => mainWindow && mainWindow.minimize());
  ipcMain.handle('window:hide', () => mainWindow && mainWindow.hide());
  ipcMain.handle('window:close', () => app.quit());
  ipcMain.handle('window:set-opacity', (_e, val) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setOpacity(Math.max(0.28, Math.min(1, Number(val) || 1)));
    }
    return { ok: true };
  });
  ipcMain.handle('window:set-always-on-top', (_e, flag) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setAlwaysOnTop(Boolean(flag), 'screen-saver');
      mainWindow.webContents.send('overlay-state', getOverlayState());
    }
    return getOverlayState();
  });
  ipcMain.handle('window:toggle-click-through', (_e, val) => {
    toggleClickThrough(val);
    return getOverlayState();
  });
  ipcMain.handle('window:toggle-mini', (_e, val) => {
    toggleMiniMode(val);
    return getOverlayState();
  });
  ipcMain.handle('shell:open-external', (_e, url) => {
    if (typeof url === 'string' && /^(https?:|steam:)/i.test(url)) {
      shell.openExternal(url);
    }
  });
  ipcMain.handle('notify:show', (_e, { title, body }) => {
    if (Notification.isSupported()) {
      new Notification({ title: title || 'Looty Bay Ops — ROB RUN', body: body || '' }).show();
    }
  });

  // Live ROB RUN & Steam APIs
  ipcMain.handle('robrun:steam-live', async () => {
    try { return { ok: true, data: await getSteamLiveStatus() }; }
    catch (err) { return { ok: false, error: err.message }; }
  });
  ipcMain.handle('robrun:detect-client', async () => detectRobRunClient());
  ipcMain.handle('robrun:scan-install', () => scanSteamRobRunInstall());
  ipcMain.handle('robrun:simulate-event', (_e, evt) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('live-event', { timestamp: Date.now(), ...evt });
    }
    return { ok: true };
  });
}

app.whenReady().then(() => {
  registerIpc();
  createWindow();
  createTray();
  registerHotkeys();
  startWebhookServer();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (webhookServer) {
    try { webhookServer.close(); } catch {}
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
