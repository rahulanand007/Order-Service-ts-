module.exports = {
  testEnvironment: 'node',
  verbose: true,
  forceExit: true,
  clearMocks: true,
  detectOpenHandles: true,
  // setupFilesAfterEnv: ['./src/api/v1/__tests__/jest.setup.ts'],
  globalSetup: './src/api/v1/__tests__/globalSetup.ts',
  globalTeardown: './src/api/v1/__tests__/globalTeardown.ts',
  coverageDirectory: 'coverage',
  collectCoverage: false,
  collectCoverageFrom: ['src/api/v1/**/*.ts'],
  coveragePathIgnorePatterns: ['__tests__', 'repositories'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  testTimeout: 30000,
  maxWorkers: '50%',
  testMatch: ['<rootDir>/src/api/v1/__tests__/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  moduleNameMapper: {
    '^@src/(.*)$': '<rootDir>/src/$1',
  },
  preset: 'ts-jest',
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.json',
      },
    ],
  },
};