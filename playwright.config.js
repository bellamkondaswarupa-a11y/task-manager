const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  workers: 1,
  reporter: [['list'], ['html', { outputFolder: 'reports/html', open: 'never' }],
             ['json', { outputFile: 'reports/results.json' }]],
  use: { baseURL: 'http://localhost:3100', screenshot: 'only-on-failure' },
  webServer: {
    command: 'node server.js',
    url: 'http://localhost:3100',
    reuseExistingServer: false,
    env: { PORT: '3100', DB_PATH: 'data/test-' + Date.now() + '.db' },
  },
});