# Neon Rain

A cyberpunk deck-builder. You are a courier with the Gabriel virus cure-code. Corps and governments have sent their hunters. Build your deck as you fight through four sectors.

This started as a class final project. The current version is a full client-side revamp of that game: same cards, same enemies, same story — rebuilt so you can actually play it without a database, a login, or a dead Heroku box.

## Play

```bash
npm install
npm install --prefix client
npm run dev
```

Vite prints the URL when it starts (http://localhost:5173 by default). If that port is taken, it moves to 5174, 5175, and so on — use the address in the terminal, not a hard-coded 3000.

- **Start new run** — enter a handle and jack in. Progress is saved in the browser.
- **Resume** — continue the run on this machine.
- **How to play** — hand of five, two programs a turn, draft after each win.

Production build:

```bash
npm run build
npm start
```

## What's in a run

1. Briefing
2. Fight `js@n`, `B@m`, `$yber`, then `$pam`
3. After each win (except the last): claim a legendary, then draft three cards
4. Health resets each fight. Your deck does not.

Combat is resolved locally. There is no account server.

## Original project notes

The first version used Create React App, class components, MongoDB, and Express just to start a game. Battle state was passed through `react-router` location, card effects could overwrite each other, and winning the fourth fight never reliably reached the victory screen. Those systems are gone. The pixel sprites, rain gifs, and hacking-themed cards are still here.
