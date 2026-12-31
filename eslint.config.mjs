import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt({
  rules: {
    '@stylistic/space-before-function-paren': ['error', 'always'],
    '@stylistic/arrow-parens': ['error', 'as-needed'],
    'vue/max-attributes-per-line': ['error', { singleline: 2 }],
    // Every v-html renders the bundled lesson texts and drawings, never user or network input.
    'vue/no-v-html': 'off'
  }
});
