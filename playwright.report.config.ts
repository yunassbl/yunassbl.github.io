import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Read the finished site without overwriting the results that produced its footer.
export default defineConfig({
  ...base,
  testDir: './checks',
  outputDir: 'test-results/report',
  reporter: 'list',
});
