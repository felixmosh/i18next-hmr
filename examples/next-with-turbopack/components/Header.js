import { useEffect } from 'react';

export const Header = ({ heading, title }) => {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <>
      <h2>
        i18next
        <hr />
      </h2>
      <h1>{heading}</h1>
      <a className="github" href="//www.i18next.com">
        <i className="typcn typcn-social-github-circular" />
      </a>
    </>
  );
};
