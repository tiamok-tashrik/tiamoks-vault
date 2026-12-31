# Security and privacy

TIAMOK VAULT is a client-side application. Bond records and draw history are stored in the browser's IndexedDB database on the user's device.

## Reporting a concern

Please do not publish personal bond numbers, backup files, account credentials, or other private information in a public issue.

If GitHub private vulnerability reporting is enabled for this repository, use the repository's **Security** tab to submit a report privately. Otherwise, contact the repository maintainer through an appropriate private channel before sharing details publicly.

## Data handling

- The repository does not include a server-side account or database.
- Users are responsible for protecting exported JSON and CSV files.
- OCR support loads Tesseract.js and its language resources from jsDelivr when needed.
- The app does not validate winning numbers against an official results service.
