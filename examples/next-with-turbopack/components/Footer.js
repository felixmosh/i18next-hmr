import pkg from 'i18next/package.json';
import { useTranslation } from 'react-i18next';

export const Footer = () => {
  const { t } = useTranslation('footer');

  return (
    <footer>
      <p>{t('description')}</p>
      <p>i18next v{pkg.version}</p>
    </footer>
  );
};
