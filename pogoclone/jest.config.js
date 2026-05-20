module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['**/src/tests/**/*.test.js'],
  moduleNameMapper: {
    '\\.(css|less|scss)$': '<rootDir>/src/tests/__mocks__/styleMock.js'
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/tests/**',
    '!src/main.jsx'
  ]
}
