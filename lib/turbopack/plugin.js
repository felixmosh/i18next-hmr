const path = require('node:path');

const triggerModulePattern = '**/i18next-hmr/lib/webpack/trigger.js';
const loaderPath = path.resolve(__dirname, 'loader.js');

/**
 * Creates the Turbopack rule for i18next-hmr by applying the Turbopack loader
 * to i18next-hmr's trigger module.
 *
 * @param {{ localeDirs: string[] }} options
 * @returns {Record<string, { loaders: Array<{ loader: string; options: { localesDirs: string[] } }> }>}
 */
function i18nextHmrTurbopackRule(options = {}) {
  const { localeDirs = [] } = options;

  return {
    [triggerModulePattern]: {
      loaders: [
        {
          loader: loaderPath,
          options: { localesDirs: [].concat(localeDirs).filter(Boolean) },
        },
      ],
    },
  };
}

module.exports.i18nextHmrTurbopackRule = i18nextHmrTurbopackRule;
