import { app, BrowserWindow, ipcMain, shell, dialog } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BACKEND_PORT = process.env.PORT || 5000;
const VITE_PORT = process.env.VITE_PORT || 5173;

let mainWindow = null;
let apiProcess = null;
let isQuitting = false;

/**
 * Checks whether an HTTP endpoint is reachable
 */
function checkHttpEndpoint(url, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: timeoutMs }, (res) => {
      resolve(res.statusCode && res.statusCode >= 200 && res.statusCode < 400);
    });

    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

/**
 * Wait for backend server health endpoint to respond
 */
async function waitForBackend(maxRetries = 30, intervalMs = 300) {
  const healthUrl = `http://127.0.0.1:${BACKEND_PORT}/api/health`;
  for (let i = 0; i < maxRetries; i++) {
    const ok = await checkHttpEndpoint(healthUrl, 1000);
    if (ok) return true;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  return false;
}

/**
 * Resolves path to the packaged or local server file
 */
function resolveServerScript() {
  const possiblePaths = [
    path.join(__dirname, '../api/dist/server.cjs'),
    path.join(process.resourcesPath, 'api/dist/server.cjs'),
    path.join(__dirname, '../../api/dist/server.cjs'),
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return null;
}

/**
 * Starts the SQLite + Express backend if not already running
 */
async function ensureBackendStarted() {
  const isAlreadyRunning = await checkHttpEndpoint(`http://127.0.0.1:${BACKEND_PORT}/api/health`, 800);
  if (isAlreadyRunning) {
    console.log(`[Electron] API server already running on port ${BACKEND_PORT}`);
    return;
  }

  const serverScript = resolveServerScript();
  if (!serverScript) {
    console.warn('[Electron] Backend server script not found in expected locations.');
    return;
  }

  console.log(`[Electron] Spawning API backend from: ${serverScript}`);

  const dbPath = app.isPackaged
    ? path.join(app.getPath('userData'), 'local_cases.sqlite')
    : path.resolve(__dirname, '../local_cases.sqlite');

  const env = {
    ...process.env,
    PORT: String(BACKEND_PORT),
    NODE_ENV: app.isPackaged ? 'production' : 'development',
    DB_PATH: dbPath,
  };

  // When packaged, use Electron's bundled executable as a node runtime so the user does not need Node.js installed.
  // In development, use system node.
  const executable = app.isPackaged ? process.execPath : 'node';
  const spawnEnv = app.isPackaged
    ? { ...env, ELECTRON_RUN_AS_NODE: '1' }
    : env;

  apiProcess = spawn(executable, [serverScript], {
    env: spawnEnv,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
    windowsHide: true,
  });

  apiProcess.stdout?.on('data', (data) => {
    console.log(`[API stdout] ${data.toString().trim()}`);
  });

  apiProcess.stderr?.on('data', (data) => {
    console.error(`[API stderr] ${data.toString().trim()}`);
  });

  apiProcess.on('exit', (code, signal) => {
    console.log(`[API] Server process exited with code ${code}, signal ${signal}`);
    apiProcess = null;
  });

  // Wait for health endpoint
  const ready = await waitForBackend();
  if (!ready) {
    console.warn('[Electron] Backend server health check timed out. Attempting to proceed...');
  } else {
    console.log('[Electron] API backend is ready.');
  }
}

/**
 * Safely terminate child backend process
 */
function killBackendProcess() {
  if (apiProcess && !apiProcess.killed) {
    console.log('[Electron] Stopping API backend process...');
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', String(apiProcess.pid), '/f', '/t']);
      } else {
        apiProcess.kill('SIGTERM');
      }
    } catch (err) {
      console.error('[Electron] Error stopping API process:', err);
    }
    apiProcess = null;
  }
}

/**
 * Creates the primary application window
 */
async function createMainWindow() {
  const iconPath = path.join(__dirname, '../client/public/favicon.svg');

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 960,
    minHeight: 620,
    title: 'Cases Management System',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: !app.isPackaged,
      sandbox: false,
    },
  });

  // Remove default menu for clean app appearance
  mainWindow.removeMenu();

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Open external links in default system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Determine whether Vite dev server is running
  const viteRunning = !app.isPackaged && (await checkHttpEndpoint(`http://localhost:${VITE_PORT}`));

  if (viteRunning) {
    console.log(`[Electron] Loading Vite dev server at http://localhost:${VITE_PORT}`);
    await mainWindow.loadURL(`http://localhost:${VITE_PORT}`);
  } else {
    const indexPath = path.join(__dirname, '../client/dist/index.html');
    if (fs.existsSync(indexPath)) {
      console.log(`[Electron] Loading production build: ${indexPath}`);
      await mainWindow.loadFile(indexPath);
    } else {
      console.warn(`[Electron] client/dist/index.html not found! Falling back to API root or loading screen.`);
      await mainWindow.loadURL(`http://127.0.0.1:${BACKEND_PORT}`);
    }
  }
}

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    // IPC handlers
    ipcMain.handle('app:get-version', () => app.getVersion());
    ipcMain.handle('app:is-packaged', () => app.isPackaged);

    ipcMain.on('window:minimize', () => {
      if (mainWindow) mainWindow.minimize();
    });

    ipcMain.on('window:maximize', () => {
      if (mainWindow) {
        if (mainWindow.isMaximized()) {
          mainWindow.unmaximize();
        } else {
          mainWindow.maximize();
        }
      }
    });

    ipcMain.on('window:close', () => {
      if (mainWindow) mainWindow.close();
    });

    ipcMain.on('app:open-external', (_event, url) => {
      if (url && (url.startsWith('http:') || url.startsWith('https:'))) {
        shell.openExternal(url);
      }
    });

    // Start backend and initialize window
    await ensureBackendStarted();
    await createMainWindow();

    app.on('activate', async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        await createMainWindow();
      }
    });
  });
}

// Lifecycle cleanup
app.on('before-quit', () => {
  isQuitting = true;
  killBackendProcess();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

process.on('exit', () => {
  killBackendProcess();
});

process.on('SIGINT', () => {
  killBackendProcess();
  process.exit(0);
});

process.on('SIGTERM', () => {
  killBackendProcess();
  process.exit(0);
});
