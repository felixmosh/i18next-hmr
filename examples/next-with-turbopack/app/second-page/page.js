import { readLocales } from '../../i18n.server';
import SecondPage from './second-page';

export function generateMetadata() {
  const resources = readLocales();

  return {
    title: resources.en['second-page'].title,
  };
}

export default function Page() {
  return <SecondPage />;
}
