'use client';

import Link from 'next/link';

import { useTranslation } from 'react-i18next';

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';

const SecondPage = () => {
  const { t } = useTranslation('second-page');

  return (
    <>
      <main>
        <Header heading={t('h1')} title={t('title')} />
        <Link href="/">
          <button type="button">{t('back-to-home')}</button>
        </Link>
      </main>
      <Footer />
    </>
  );
};

export default SecondPage;
