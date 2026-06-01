module.exports = {
  env: {
    node: true,
    es2021: true,
    jest: true,
  },
  extends: ['eslint:recommended'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {
    // Warn on unused vars but allow underscore-prefixed params (e.g. _req, _next)
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],

    // Allow console statements in server code
    'no-console': 'off',

    // Enforce consistent return in functions
    'consistent-return': 'warn',

    // Disallow eval
    'no-eval': 'error',

    // Enforce === over ==
    eqeqeq: ['error', 'always', { null: 'ignore' }],

    // Prevent accidental global variable leakage
    'no-implicit-globals': 'error',

    // Warn on use of undefined variables
    'no-undef': 'error',

    // Prefer const when variable is never reassigned
    'prefer-const': 'warn',

    // No trailing spaces
    'no-trailing-spaces': 'warn',

    // Require semicolons
    semi: ['warn', 'always'],

    // Single quotes for strings
    quotes: ['warn', 'single', { avoidEscape: true }],
  },
  ignorePatterns: ['node_modules/', 'coverage/', 'dist/'],
};
