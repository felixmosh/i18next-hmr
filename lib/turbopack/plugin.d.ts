export interface TurbopackLoaderRule {
  loaders: Array<{
    loader: string;
    options: {
      localesDirs: string[];
    };
  }>;
}

export declare function i18nextHmrTurbopackRule(options: {
  localeDirs: string[];
}): Record<string, TurbopackLoaderRule>;
