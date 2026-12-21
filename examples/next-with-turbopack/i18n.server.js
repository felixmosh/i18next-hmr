import fs from 'fs';
import path from 'path';
import { locales, namespaces } from './i18n';

export function readLocales() {
  const resources = {};

  for (const lng of locales) {
    resources[lng] = {};
    for (const ns of namespaces) {
      const file = path.join(process.cwd(), 'public/locales', lng, `${ns}.json`);
      resources[lng][ns] = JSON.parse(fs.readFileSync(file, 'utf-8'));
    }
  }

  return resources;
}
