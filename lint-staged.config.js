/** @type {import('lint-staged').Configuration} */
export default {
  '*.{ts,svelte}': ['eslint --fix --no-warn-ignored', 'prettier --write'],
  '*.{css,html,json}': 'prettier --write',
};
