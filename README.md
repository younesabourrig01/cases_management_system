# Setup on another computer

This is the quick setup guide for running the project locally. You only need
Node.js and a copy of this repository. The app stores its data in a local
SQLite file, so there is no database server or account to configure.

## Before starting

Install the current **Node.js LTS** release (Node 20 or newer) from
[nodejs.org](https://nodejs.org/). `npm` is included with Node.js.

Clone the project and open its folder:

```powershell
git clone https://github.com/younesabourrig01/cases_ms.git cases_managment_system
cd cases_managment_system
```

## Install dependencies

Run these commands once on each new computer:

```powershell
cd api
npm install
cd ..\client
npm install
```

Do not copy `node_modules`; `npm install` recreates it correctly for the new
machine.

## Run the app

Open **two PowerShell windows** in the project folder.

In the first window, start the API:

```powershell
cd api
npm run dev
```

Wait until it says the API is running on port `5000`.

In the second window, start the website:

```powershell
cd client
npm run dev
```

Open the URL printed by Vite—normally
[http://localhost:5173](http://localhost:5173)—in a browser. Keep both
terminals running while using the app. Stop either one with `Ctrl+C`.

## Moving your data to another computer

All app data is in `api/local_cases.sqlite`. To transfer it:

1. Stop the API on both computers.
2. Copy `api/local_cases.sqlite` from the old computer to the same location on
   the new one, replacing the new file if it exists.
3. Start the API and client normally.

If the old computer has `local_cases.sqlite-wal` and `local_cases.sqlite-shm`
files, copy those alongside the main `.sqlite` file too. The safest option is
to copy all three while the API is stopped.

## Notes

- The SQLite database is created automatically the first time the API starts.
- No `.env` file or MongoDB setup is required for the normal local/offline
  setup.
- Keep the database file private; it contains the app's saved data.
- If `npm install` fails while installing `better-sqlite3`, update Node.js to
  the latest LTS release and run the command again.
- If PowerShell says script execution is disabled for `npm.ps1`, use `npm.cmd`
  in the same commands (for example, `npm.cmd install`).
