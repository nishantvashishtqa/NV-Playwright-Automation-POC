import 'dotenv/config';
import { defineConfig } from '@playwright/test';

export default defineConfig({

  testDir: './tests',
  reporter: 'html',
  workers: 1,

  use: {
    baseURL: process.env.ALLEGO_BASE_URL,
    headless: false,
  },

  projects: [

    // A2: Login and save authentication state
    {
      name: 'setup',
      testMatch: '**/auth.setup.spec.js',
      use: { browserName: 'chromium' },
    },

    // Chromium browser
    {
      name: 'chromium',
      testIgnore: '**/auth.setup.spec.js',
      dependencies: ['setup'],
      use: { browserName: 'chromium' },
    },

    // Firefox browser
    {
      name: 'firefox',
      testIgnore: '**/auth.setup.spec.js',
      dependencies: ['setup'],
      use: { browserName: 'firefox' },
    },

    // WebKit browser
    {
      name: 'webkit',
      testIgnore: '**/auth.setup.spec.js',
      dependencies: ['setup'],
      use: { browserName: 'webkit' },
    },

  ],

});
