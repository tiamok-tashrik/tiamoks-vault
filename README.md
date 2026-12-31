<div align="center">

<img src="icon-192.png" width="88" height="88" alt="TIAMOK VAULT app icon">

# TIAMOK VAULT

### Prize Bond Manager

**Organize your bond numbers. Check draw results. Keep your records on your device.**

[Open the live application](https://vault.tiamok-technology.workers.dev/) · [TIAMOK Technology](https://org.tiamok-technology.workers.dev/)

![Static web app](https://img.shields.io/badge/Type-Progressive%20Web%20App-172432?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F3BD4D?style=flat-square&logo=javascript&logoColor=172432)
![Storage](https://img.shields.io/badge/Storage-Browser%20IndexedDB-167653?style=flat-square)

</div>

---

## About

**TIAMOK VAULT** is a lightweight prize bond organizer and draw-checking application from **TIAMOK Technology**. It helps users keep a personal list of seven-digit bond numbers, compare that list with draw numbers, and keep a history of checks.

The application is browser-based. It does not require an account or a project backend: bond records and draw history are stored locally in the browser using IndexedDB.

## Features

- **Bond collection** — add, search, and remove seven-digit bond numbers.
- **Draw checking** — paste winning numbers and compare them with your saved collection.
- **Image and file input** — import an image for in-browser OCR, or read a text/CSV file.
- **Draw history** — review previous checks and see which results match the current collection.
- **Exports** — download bond lists and individual draw checks as CSV files.
- **Backup and restore** — export local records to JSON and restore them later.
- **Light and dark themes** — choose a theme or follow the device preference.
- **Installable app shell** — a manifest and service worker support installation and app-shell caching in compatible browsers.

## Privacy and data

TIAMOK VAULT stores bond numbers and draw history in **IndexedDB on the device and browser where it is used**.

- There is no account system or application server in this repository.
- Your bond list is not synced between devices.
- Clearing browser/site data can remove your records. Export a backup regularly.
- JSON backups and CSV exports are ordinary files. Keep them somewhere private.
- Image recognition uses Tesseract.js, loaded from jsDelivr when OCR is first used. Recognition runs in the browser; the application does not send the selected image to a TIAMOK server.
- The app does not fetch or verify official prize bond results. Enter or import the numbers yourself and verify them against the relevant official publication.

## Run locally

You only need a modern browser and a local static web server. No build step or package installation is required.

1. Clone the repository:

   \`\`\`bash
   git clone https://github.com/tiamok-tashrik/tiamoks-vault.git
   cd tiamoks-vault
   \`\`\`

2. Start a local server. For example, with Python:

   \`\`\`bash
   python -m http.server 8080
   \`\`\`

3. Open [http://localhost:8080](http://localhost:8080).

Use \`localhost\` or HTTPS for service-worker and install features. Opening \`index.html\` directly as a \`file://\` URL may prevent some browser features from working.

## Project structure

\`\`\`text
tiamoks-vault/
├── index.html       # Application page and semantic markup
├── styles.css       # Responsive interface styles and themes
├── app.js           # Client-side application and storage logic
├── manifest.json    # Progressive Web App metadata and icons
├── sw.js            # App-shell caching for supported offline use
├── icon-192.png     # App icon
├── icon-512.png     # High-resolution app icon
├── README.md        # Project documentation
├── CONTRIBUTING.md  # Contribution guidelines
├── SECURITY.md      # Security and privacy notes
├── CHANGELOG.md     # Project change history
└── .gitignore       # Local development exclusions
\`\`\`

## How to use

1. Open the application and add your seven-digit bond numbers in **Bonds**.
2. Open **Check draw** and paste the winning numbers, or import an image/text file.
3. If you use OCR, review the extracted numbers carefully before running the check.
4. Open **History** to review a saved check or export it as CSV.
5. Open **Backup** to download a JSON backup. Keep a copy before changing devices or clearing browser data.

## Technology

- HTML5 and CSS
- Vanilla JavaScript
- IndexedDB for local data storage
- Web App Manifest and Service Worker
- Tesseract.js for optional in-browser OCR

## Important notes

TIAMOK VAULT is a personal record-keeping and comparison tool. A match shown by the app is not confirmation of a prize claim or payment. Always check the official draw publication and follow the relevant official process.

The application is provided as-is. Browser storage availability, OCR accuracy, and offline behaviour can vary by browser and device.

## License

This repository currently has no license file. Public visibility on GitHub does not grant permission to reuse, modify, or redistribute the source. Contact the maintainer if you need permission or a license for reuse.

## Contributing

Bug reports and focused improvements are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Do not post real bond numbers, personal information, or private backup files in public issues.

## Maintainer

**TIAMOK Technology**  
[Official website](https://org.tiamok-technology.workers.dev/) · [GitHub repository](https://github.com/tiamok-tashrik/tiamoks-vault)

---

<div align="center">

**TIAMOK TECHNOLOGY**  
*INNOVATION BEYOND INFINITY.*

</div>
