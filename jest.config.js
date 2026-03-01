module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  collectCoverageFrom: [
    'server/**/*.js',
    '!server/database/**',
    '!**/node_modules/**'
  ],
  testTimeout: 15000,
  setupFilesAfterFramework: ['./tests/setup.js']
};
