'use client';

import Link from 'next/link';

import { useTranslation, Trans } from 'react-i18next';

import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

const Homepage = () => {
  const { t, i18n } = useTranslation('common');
  const nextLocale = i18n.language === 'en' ? 'de' : 'en';

  return (
    <>
      <main>
        <Header heading={t('h1')} title={t('title')} />
        <div style={{ display: 'inline-flex', width: '90%' }}>
          <div style={{ width: '50%' }}>
            <h3 style={{ minHeight: 70 }}>{t('blog.optimized.question')}</h3>
            <p>
              <Trans i18nKey="blog.optimized.answer">
                Then you may have a look at{' '}
                <a href="https://locize.com/blog/next-i18next/">this blog post</a>.
              </Trans>
            </p>
            <a href="https://locize.com/blog/next-i18next/">
              <img style={{ width: '50%' }} src="/next-i18next.jpg" />
            </a>
          </div>
          <div style={{ width: '50%' }}>
            <h3 style={{ minHeight: 70 }}>{t('blog.ssg.question')}</h3>
            <p>
              <Trans i18nKey="blog.ssg.answer">
                Then you may have a look at{' '}
                <a href="https://locize.com/blog/next-i18n-static/">this blog post</a>.
              </Trans>
            </p>
            <a href="https://locize.com/blog/next-i18n-static/">
              <img style={{ width: '50%' }} src="/next-i18n-static.jpg" />
            </a>
          </div>
        </div>
        <hr style={{ marginTop: 20, width: '90%' }} />
        <div>
          <button type="button" onClick={() => i18n.changeLanguage(nextLocale)}>
            {t('change-locale', { changeTo: nextLocale })}
          </button>
          <Link href="/second-page">
            <button type="button">{t('to-second-page')}</button>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Homepage;
