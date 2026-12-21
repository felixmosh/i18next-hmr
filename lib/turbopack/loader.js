const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const snapshots = new Map();

function collectFiles(dir, addContextDependency) {
  const files = [];

  const walk = (currentDir) => {
    addContextDependency(currentDir);

    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      const entryPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        walk(entryPath);
      } else if (entry.isFile()) {
        files.push({ path: entryPath, stat: fs.statSync(entryPath) });
      }
    }
  };

  walk(dir);

  return files.sort((a, b) => a.path.localeCompare(b.path));
}

function getChangedFiles(previousSnapshot, nextSnapshot) {
  const changedFiles = [];

  for (const [filePath, entry] of nextSnapshot) {
    const previous = previousSnapshot.get(filePath);

    if (!previous || previous.mtimeMs !== entry.mtimeMs || previous.size !== entry.size) {
      changedFiles.push(entry.relativePath);
    }
  }

  for (const [filePath, entry] of previousSnapshot) {
    if (!nextSnapshot.has(filePath)) {
      changedFiles.push(entry.relativePath);
    }
  }

  return changedFiles;
}

/**
 * Turbopack equivalent of i18next-hmr's webpack loader.
 *
 * Replaces the `__PLACEHOLDER__` trigger module with the list of locale files
 * changed since the previous compilation of the same target (`web`/`node`).
 * Locale files are added as loader dependencies so Turbopack re-runs this loader
 * and propagates an HMR update to i18next-hmr's runtime.
 */
module.exports = function i18nextHmrTurbopackLoader() {
  const options = this.getOptions ? this.getOptions() : this.query || {};
  const localesDirs = []
    .concat(options.localesDirs || [], options.localesDir || [])
    .filter(Boolean);

  if (localesDirs.length === 0) {
    throw new Error('i18next-hmr: `localesDir` or `localesDirs` option is required');
  }

  const target = this.target || 'unknown';
  const snapshotKey = `${this.rootContext || ''}|${this.resourcePath || ''}|${target}|${localesDirs.join('\0')}`;
  const previousSnapshot = snapshots.get(snapshotKey) || new Map();
  const nextSnapshot = new Map();
  const hash = crypto.createHash('sha1');
  const addContextDependency =
    typeof this.addContextDependency === 'function'
      ? (dir) => this.addContextDependency(dir)
      : () => {};

  for (const localesDir of localesDirs) {
    if (!fs.existsSync(localesDir)) {
      throw new Error(`i18next-hmr: '${localesDir}' not found`);
    }

    const files = collectFiles(localesDir, addContextDependency);

    for (const { path: filePath, stat } of files) {
      if (typeof this.addDependency === 'function') {
        this.addDependency(filePath);
      }

      const fileExt = path.extname(filePath);
      const relativePath = path
        .relative(localesDir, filePath)
        .slice(0, -1 * fileExt.length || undefined)
        .split(path.sep)
        .join('/');

      nextSnapshot.set(filePath, {
        relativePath,
        mtimeMs: stat.mtimeMs,
        size: stat.size,
      });

      hash.update(`${filePath}\0${stat.mtimeMs}\0${stat.size}\0`);
    }
  }

  const changedFiles = getChangedFiles(previousSnapshot, nextSnapshot);
  snapshots.set(snapshotKey, nextSnapshot);

  return `module.exports = ${JSON.stringify({ changedFiles, stamp: hash.digest('hex') })};\n`;
};
