module.exports = {
  root: true,
  env: {
    browser: true,
    es2020: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  settings: {
    react: {
      version: '19.0',
    },
  },
  plugins: ['react-refresh'],
  rules: {
    // Warn when non-component values are exported from a module (fast refresh compat)
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],

    // Warn on unused vars but allow underscore-prefixed params
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],

    // Prop types not required — project uses TypeScript-style JSDoc or runtime validation
    'react/prop-types': 'off',

    // Enforce === over ==
    eqeqeq: ['error', 'always', { null: 'ignore' }],

    // Prefer const for block-scoped variables
    'prefer-const': 'warn',

    // No trailing spaces
    'no-trailing-spaces': 'warn',

    // Require semicolons
    semi: ['warn', 'always'],

    // Single quotes for JS strings (JSX uses double quotes by default)
    quotes: ['warn', 'single', { avoidEscape: true, allowTemplateLiterals: true }],

    // Hooks rules (exhaustive deps)
    'react-hooks/exhaustive-deps': 'warn',
    'react-hooks/rules-of-hooks': 'error',
  },
};
