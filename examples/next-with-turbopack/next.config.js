const path = require('path');
const { i18nextHmrTurbopackRule } = require('i18next-hmr/turbopack');

module.exports = {
  agentRules: false,
  turbopack: {
    root: path.resolve(__dirname),
    rules: {
      ...i18nextHmrTurbopackRule({
        localeDirs: [path.resolve(__dirname, 'public/locales')],
      }),
    },
  },
};
