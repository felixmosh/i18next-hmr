import { readLocales } from '../i18n.server';
import { Providers } from './providers';

export default function RootLayout({ children }) {
  const resources = readLocales();

  return (
    <html lang="en">
      <head>

        <link href="/app.css" rel="stylesheet" />
        <link
          href="https://fonts.googleapis.com/css?family=Open+Sans:300,400|Oswald:600"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers resources={resources}>{children}</Providers>
      </body>
    </html>
  );
}
