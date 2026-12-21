const path = require('node:path');
const fs = require('node:fs');
const { i18nextHmrTurbopackRule } = require('../../lib/turbopack/plugin');

const triggerRuleKey = '**/i18next-hmr/lib/webpack/trigger.js';
const loaderPath = path.resolve(__dirname, '../../lib/turbopack/loader.js');

describe('Turbopack - plugin', () => {
  it('should create a rule for the trigger module', () => {
    const rules = i18nextHmrTurbopackRule({ localeDirs: ['/app/public/locales'] });

    expect(rules).toEqual({
      [triggerRuleKey]: {
        loaders: [
          {
            loader: loaderPath,
            options: { localesDirs: ['/app/public/locales'] },
          },
        ],
      },
    });
  });

  it('should support multiple localeDirs and filter empty values', () => {
    const rules = i18nextHmrTurbopackRule({
      localeDirs: ['/app/public/locales', '', null, undefined, '/app/src/locales'],
    });

    expect(rules[triggerRuleKey].loaders[0].options.localesDirs).toEqual([
      '/app/public/locales',
      '/app/src/locales',
    ]);
  });

  it('should point to an existing loader file', () => {
    expect(fs.existsSync(loaderPath)).toBe(true);
  });
});
