import i18next from 'i18next';
import HttpBackend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';
import { HMRPlugin } from 'i18next-hmr/plugin';

export const locales = ['en', 'de'];
export const namespaces = ['common', 'footer', 'second-page'];

export function createI18n(resources) {
  const instance = i18next.createInstance();

  instance.use(HttpBackend).use(initReactI18next);

  if (process.env.NODE_ENV !== 'production') {
    instance.use(new HMRPlugin({ webpack: { client: typeof window !== 'undefined', server: false } }));
  }

  instance.init({
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: locales,
    ns: namespaces,
    defaultNS: 'common',
    resources,
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    interpolation: {
      escapeValue: false,
    },
  });

  return instance;
}
