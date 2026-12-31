# Contributing

Thank you for considering a contribution to TIAMOK VAULT.

## Before you start

- Check existing issues and pull requests to avoid duplicating work.
- Keep changes focused and explain the problem they solve.
- Do not include real prize bond numbers, personal data, browser backups, passwords, or other private information in commits or issue reports.
- Do not add third-party libraries without explaining why they are needed.

## Development

The project is a static browser application and has no build step.

\`\`\`bash
python -m http.server 8080
\`\`\`

Then open \`http://localhost:8080\` in a current browser.

## Pull requests

Please include a clear summary, steps to reproduce or test, screenshots for meaningful interface changes using sample data only, and notes about any change to local storage or backup compatibility.

Keep the application compatible with existing IndexedDB records and exported backups unless a migration is included and documented.
