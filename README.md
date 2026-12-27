# Van Stock

A phone-first web app for tradespeople to track the parts they carry on their van.

- **First use:** say how many bays the van has, then choose one or more trades and count parts on a ready-made list, or start from a blank list. Several trades are joined into one list, with shared parts shown once.
- **Trade lists:** electrician, plumber, heating engineer, gas engineer, carpenter / joiner, painter / decorator, plasterer / dryliner, tiler, roofer, air con / refrigeration, fire and security, data and network, solar PV and EV chargers, handyman / maintenance and locksmith. After setup, **Add from a trade list** on the Stock tab counts more parts from any of them.
- **Bays:** each part can be given a bay, shown on its row. Filter the Use tab by bay, or search for `bay 2`. Change the number of bays on the More tab.
- **Barcodes:** scan a part with the phone camera to record a use (Use tab), restock it (Stock tab) or count it (setup). The first time a code is scanned, say which part it is, or add it as a new part, and the app remembers it. Numbers can also be typed, or entered with a Bluetooth scanner.
- **Quick add:** type `15mm elbow 12` or `twin and earth 50m` in one box, or paste a whole list. Works in setup and on the Stock tab.
- **On the job:** tap **Use 1** beside a part, or tap the part to enter a larger amount. Stock is deducted straight away, with an Undo.
- **Current job:** optionally type a job or address, and each use is recorded against it.
- **Stock:** add, edit and restock parts, and see what is low or out.
- **History:** every use and stock change by day, each one undoable.

## How it works

Plain HTML, CSS and JavaScript, with no build step and no server code. It works offline and can be installed to a phone's home screen.

Data is saved in the browser on that device (`localStorage`). It is not shared between devices, so the More tab has backup download and restore.

| File | Purpose |
| --- | --- |
| `index.html` | Page shell |
| `store.js` | Stock data and rules |
| `starters.js` | Ready-made part lists for each trade |
| `scanner.js` | Camera barcode reading |
| `vendor/zxing.min.js` | [ZXing](https://github.com/zxing-js/library) 0.23.0 (Apache-2.0), for phones without a built-in barcode reader |
| `app.js` | Screens and interaction |
| `stylesheet.css` | Styles, including dark mode |
| `sw.js` | Offline support |
| `tests/store.test.html` | Tests for `store.js` |

## Run it locally

On Windows, with nothing to install:

```bash
powershell -ExecutionPolicy Bypass -File serve.ps1
```

Then open <http://localhost:8123>. For the tests, open <http://localhost:8123/tests/store.test.html>.

## Deploy

Upload the files to any static host. Offline use and home-screen install need HTTPS.

When adding a new file the app needs offline, list it in `FILES` in `sw.js`.

## Releasing an update

1. Raise `VERSION` at the top of `sw.js` by one. Do this for every release, however small. Phones only notice a release when `sw.js` changes.
2. Upload all the changed files, including `sw.js`.

Each phone checks for a new version when the app opens, when it comes back on screen, and every hour while open. It downloads the whole new version in the background, then shows **A new version of Van Stock is ready** with an **Update** button. If that's ignored, the new version starts the next time the app is fully closed and reopened.

Updating replaces the app's files only. Customers' stock is stored separately and is kept. Just before updating, the app also saves a copy of the stock, which **Restore data from before the last update** on the More tab can bring back. The More tab shows the version a phone is running.

If a release changes how data is saved, `cleanState` in `store.js` must still load the older shape. Add a test for it in `tests/store.test.html`.

## Locking the app

`lock.json` is a remote on/off switch. Each time the app opens it reads this file from the server, past the offline cache.

- To lock: set `lock.json` to `{ "locked": true }` and upload that one file. On its next open with a connection, the app shows "Van Stock is locked, please contact the author to continue" and nothing else works.
- To unlock: set it back to `{ "locked": false }`.

Locking never touches the stock saved on the phone. The last seen state is remembered, so a locked app stays locked even offline. The app is never locked on `localhost`, so your own testing is unaffected. The lock check is built into the app, so flipping `lock.json` needs no new app version once a phone is on version 10 or later.
