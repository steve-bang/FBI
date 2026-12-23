import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  { ignores: ['dist'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Tiền là chuỗi decimal: cấm parseFloat/Number trên giá trị tiền ở nơi khác ngoài lib/money.
      'no-restricted-globals': ['error', { name: 'parseFloat', message: 'Dùng lib/money cho giá trị tiền.' }],
    },
  },
);
