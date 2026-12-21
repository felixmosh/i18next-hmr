'use client';

import { useMemo, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { createI18n } from '../i18n';

export const Providers = ({ children, resources }) => {
  const [initialResources] = useState(() => resources);
  const i18n = useMemo(() => createI18n(initialResources), [initialResources]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
};
