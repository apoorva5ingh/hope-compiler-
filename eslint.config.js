// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
export default [ {ignores:['**/dist/**','**/node_modules/**']}, js.configs.recommended,
 {files:['backend/**/*.js','frontend/vite.config.js'],languageOptions:{globals:globals.node,ecmaVersion:'latest',sourceType:'module'}},
 {files:['frontend/src/**/*.{js,jsx}'],plugins:{react},languageOptions:{globals:globals.browser,parserOptions:{ecmaFeatures:{jsx:true}}},rules:{'react/jsx-uses-vars':'error','react/jsx-uses-react':'off'}}];
