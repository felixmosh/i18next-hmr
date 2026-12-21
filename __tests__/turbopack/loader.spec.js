const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const loader = require('../../lib/turbopack/loader');

const tempDirs = [];

function createLocalesDir(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18next-hmr-turbopack-'));

  tempDirs.push(dir);

  for (const [relativePath, content] of Object.entries(files)) {
    const filePath = path.join(dir, relativePath);

    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content);
  }

  return dir;
}

function runLoader({
  options,
  target = 'web',
  resourcePath = '/app/trigger.js',
  rootContext = '/app',
} = {}) {
  const context = {
    getOptions: () => options,
    target,
    resourcePath,
    rootContext,
    addDependency: jest.fn(),
    addContextDependency: jest.fn(),
  };

  const output = loader.call(context, `module.exports = '__PLACEHOLDER__';`);
  const module = { exports: null };

  new Function('module', output)(module);

  return { context, output, result: module.exports };
}

afterEach(() => {
  while (tempDirs.length) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('Turbopack - loader', () => {
  it('should throw when localesDir option is missing', () => {
    expect(() => runLoader({ options: {} })).toThrow(
      'i18next-hmr: `localesDir` or `localesDirs` option is required'
    );
  });

  it('should throw when a localesDir does not exist', () => {
    const missingDir = path.join(os.tmpdir(), 'i18next-hmr-missing-dir');

    expect(() => runLoader({ options: { localesDirs: [missingDir] } })).toThrow(
      `i18next-hmr: '${missingDir}' not found`
    );
  });

  it('should support a single localesDir option', () => {
    const dir = createLocalesDir({ 'en/translation.json': '{}' });

    const { result } = runLoader({ options: { localesDir: dir } });

    expect(result.changedFiles).toEqual(['en/translation']);
  });

  it('should return all locale files on the first run with normalized relative paths', () => {
    const dir = createLocalesDir({
      'en/translation.json': '{}',
      'en/nested/namespace.json': '{}',
      'he/translation.json': '{}',
    });

    const { result } = runLoader({ options: { localesDirs: [dir] } });

    expect(result.changedFiles).toEqual([
      'en/nested/namespace',
      'en/translation',
      'he/translation',
    ]);
  });

  it('should add locale files and directories as dependencies', () => {
    const dir = createLocalesDir({
      'en/translation.json': '{}',
      'en/nested/namespace.json': '{}',
    });

    const { context } = runLoader({ options: { localesDirs: [dir] } });

    expect(context.addDependency).toHaveBeenCalledWith(path.join(dir, 'en/translation.json'));
    expect(context.addDependency).toHaveBeenCalledWith(path.join(dir, 'en/nested/namespace.json'));
    expect(context.addContextDependency).toHaveBeenCalledWith(dir);
    expect(context.addContextDependency).toHaveBeenCalledWith(path.join(dir, 'en'));
    expect(context.addContextDependency).toHaveBeenCalledWith(path.join(dir, 'en/nested'));
  });

  it('should only return changed files after the first run', () => {
    const dir = createLocalesDir({
      'en/translation.json': '{}',
      'he/translation.json': '{}',
    });
    const options = { localesDirs: [dir] };

    runLoader({ options });
    fs.writeFileSync(path.join(dir, 'en/translation.json'), '{"updated":true}');

    const { result } = runLoader({ options });

    expect(result.changedFiles).toEqual(['en/translation']);
  });

  it('should return no changed files when nothing changed', () => {
    const dir = createLocalesDir({ 'en/translation.json': '{}' });
    const options = { localesDirs: [dir] };

    runLoader({ options });
    const firstOutput = runLoader({ options }).output;
    const secondOutput = runLoader({ options }).output;

    expect(JSON.parse(firstOutput.replace(/^module\.exports = |;\n$/g, '')).changedFiles).toEqual(
      []
    );
    expect(secondOutput).toEqual(firstOutput);
  });

  it('should include deleted files as changed', () => {
    const dir = createLocalesDir({
      'en/translation.json': '{}',
      'en/other.json': '{}',
    });
    const options = { localesDirs: [dir] };

    runLoader({ options });
    fs.rmSync(path.join(dir, 'en/other.json'));

    const { result } = runLoader({ options });

    expect(result.changedFiles).toEqual(['en/other']);
  });

  it('should change the stamp when a locale file changes', () => {
    const dir = createLocalesDir({ 'en/translation.json': '{}' });
    const options = { localesDirs: [dir] };

    const first = runLoader({ options }).result;
    fs.writeFileSync(path.join(dir, 'en/translation.json'), '{"updated":true}');
    const second = runLoader({ options }).result;

    expect(second.stamp).not.toEqual(first.stamp);
  });

  it('should keep separate snapshots per target', () => {
    const dir = createLocalesDir({
      'en/translation.json': '{}',
      'he/translation.json': '{}',
    });
    const options = { localesDirs: [dir] };

    runLoader({ options, target: 'web' });
    fs.writeFileSync(path.join(dir, 'en/translation.json'), '{"updated":true}');

    const webResult = runLoader({ options, target: 'web' }).result;
    const nodeResult = runLoader({ options, target: 'node' }).result;

    expect(webResult.changedFiles).toEqual(['en/translation']);
    expect(nodeResult.changedFiles).toEqual(['en/translation', 'he/translation']);
  });

  it('should support multiple locales directories', () => {
    const firstDir = createLocalesDir({ 'en/first.json': '{}' });
    const secondDir = createLocalesDir({ 'he/second.json': '{}' });
    const options = { localesDirs: [firstDir, secondDir] };

    runLoader({ options });
    fs.writeFileSync(path.join(secondDir, 'he/second.json'), '{"updated":true}');

    const { result } = runLoader({ options });

    expect(result.changedFiles).toEqual(['he/second']);
  });
});
