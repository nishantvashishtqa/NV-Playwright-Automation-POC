# Nishant Playwright POC

**Project owner:** Nishant Vashisht  
**Framework:** Playwright Test (JavaScript)

This proof of concept contains browser and API automation examples for the Allego and Practice Software Testing Toolshop applications.

## Project structure

```text
Nishant Playwright POC/
├── src/pages/                 # Page Object Model classes
├── tests/
│   ├── allego/                # Allego UI tests
│   └── toolshop/              # Toolshop UI and API tests
├── playwright.config.js       # Browser projects and test configuration
├── package.json               # Project metadata and npm scripts
├── package-lock.json          # Locked dependency versions
└── .env.example               # Environment-variable template
```

## Prerequisites

- Node.js (LTS recommended)
- npm

## Setup

1. Extract this folder.
2. Install dependencies:

   ```bash
   npm install
   npx playwright install
   ```

3. Create your local environment file by copying `.env.example` to `.env`.
4. Add any required application credentials and URLs to `.env`. Keep `.env` private; it is excluded from the project package.
5. Run the tests:

   ```bash
   npm test
   ```

Useful commands:

```bash
npm run test:chromium
npm run report
```

The configured projects include Chromium, Firefox, and WebKit. The `setup` project creates a Toolshop test account and saves its browser session under `playwright/.auth/`; this generated session file is local and should not be shared.

## Notes

- Tests use environment variables for credentials and application URLs.
- Authentication state, generated reports, test results, dependencies, and Git history are intentionally excluded from this handoff archive.
- The Toolshop registration examples use the sample name Nishant Vashisht. Replace the sample test data if your target environment requires different details.
