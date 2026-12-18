import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4322';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  timeout: 60_000,
  workers: 3,
  forbidOnly: true,
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['html', { open: 'never' }],
  ],
  use: { baseURL, viewport: { width: 1440, height: 900 }, trace: 'retain-on-failure' },
  projects: [
    { name: 'unit', testMatch: '**/*.unit.ts' },
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', testIgnore: '**/resume-print.spec.ts', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4322 --ignore-lock',
    url: baseURL,
    reuseExistingServer: false,
  },
});
