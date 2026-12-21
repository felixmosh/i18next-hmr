import { readLocales } from '../i18n.server';
import Homepage from './home-page';

export function generateMetadata() {
  const resources = readLocales();

  return {
    title: resources.en.common.title,
  };
}

export default function Page() {
  return <Homepage />;
}
