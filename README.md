# Cases Management System (Desktop & Web)

> **Note:** This project was created **under demand** as a custom offline-first desktop & web inventory and stock management system for phone models and phone cases.

![Electron](https://img.shields.io/badge/Electron-47848F?style=for-the-badge&logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)

## Prerequisites

- **Node.js LTS** (version 20 or newer, recommended v22+): Download from [nodejs.org](https://nodejs.org/).
- **Git**: Download from [git-scm.com](https://git-scm.com/).

---

## 1. Setup & Installation

Clone the repository and open the folder:

```powershell
git clone https://github.com/younesabourrig01/cases_ms.git cases_managment_system
cd cases_managment_system
```

Install the dependencies for the root, backend, and frontend:

```powershell
# 1. Install root dependencies (Electron & Builder)
npm install

# 2. Install backend dependencies (Express & SQLite)
cd api
npm install

# 3. Install frontend dependencies (React & Vite)
cd ..\client
npm install

# Return to root
cd ..
```

> **Note**: If Electron needs to finish downloading its prebuilt binary, run:
>
> ```powershell
> node node_modules/electron/install.js
> ```

---

## 2. Running as a Desktop App (Recommended)

### A. Quick Start (Desktop Production Build)

Build both the frontend and backend, then launch the desktop app:

```powershell
# Build both client and api
npm run build

# Start the desktop app
npm start
```

_Electron will automatically launch the built-in SQLite Express API in the background on port `5000` and display the desktop window._

---

### B. Development Mode (with Live Hot-Reloading)

If you are developing or modifying the UI and want live hot-reloading:

1. **Terminal 1** (start Vite frontend dev server):
   ```powershell
   npm run dev:client
   ```
2. **Terminal 2** (launch Electron desktop window):
   ```powershell
   npm start
   ```

_Electron detects the active Vite server at `http://localhost:5173` and connects with Hot Module Replacement (HMR)._

---

## 3. Packaging into Windows Executable (.exe)

To generate a standalone Windows installer (`.exe`) or portable application that can be distributed to other computers:

```powershell
# Package the app using electron-builder
npm run dist
```

The compiled installer and portable binaries will be created in the `release/` directory:

- **`release/Cases Management System Setup 1.0.0.exe`** (Standard Windows Installer)
- **`release/Cases Management System 1.0.0.exe`** (Portable standalone executable)

---

## 4. Running in Web Browser Mode (Optional)

If you prefer to run the app in a regular web browser without Electron:

1. **Window 1 (Backend API):**
   ```powershell
   cd api
   npm run dev
   ```
2. **Window 2 (Frontend Client):**
   ```powershell
   cd client
   npm run dev
   ```
3. Open your browser at [http://localhost:5173](http://localhost:5173).

---

## Project Structure

```
cases_managment_system/
├── electron/
│   ├── main.js             # Electron main process (lifecycle & backend orchestration)
│   ├── preload.cjs         # Context bridge for secure window controls
├── api/                    # Express.js REST API + SQLite backend
│   ├── src/                # Controllers, routes, and SQLite schema
│   ├── dist/               # Compiled server bundle (server.cjs)
│   └── local_cases.sqlite  # Local database file
├── client/                 # React 19 + TypeScript + Vite frontend
│   ├── src/                # UI components, store, RTK Query API
│   └── dist/               # Production frontend build
├── package.json            # Root configuration, scripts & electron-builder settings
└── README.md
```

---

## Database & Data Persistence

- **100% Offline-First**: Uses local SQLite database (`local_cases.sqlite`) via `better-sqlite3`. No external database server or internet connection is required.
- **Packaged App**: When installed via the `.exe` installer, data is safely stored in the user's OS application directory (`%APPDATA%/cases-management-system/`) to persist across updates.
- **Backup**: To back up your data, copy the `local_cases.sqlite` file.

---

## Troubleshooting

- **`better-sqlite3` build issues**: Ensure you are using the Node.js LTS release.
- **PowerShell execution policy error**: If PowerShell displays an error like `File ... cannot be loaded because running scripts is disabled`, use `npm.cmd` instead of `npm` (e.g. `npm.cmd start`).
- **Port 5000 in use**: If another process is using port `5000`, close it or specify another port via the `PORT` environment variable before running.
