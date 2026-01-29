export interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

export interface ComparisonResult {
  missing: MissingUrl[];
  duplicates: DuplicateUrl[];
  onlyInHomolog: OnlyInHomologUrl[];
  stats: {
    totalProduction: number;
    totalHomologation: number;
    missingCount: number;
    duplicateCount: number;
    matchedCount: number;
    onlyInHomologCount: number;
  };
}

export interface MissingUrl {
  slug: string;
  productionUrl: string;
}

export interface DuplicateUrl {
  slug: string;
  homologUrl: string;
  productionUrl?: string;
  basePath?: string;
}

export interface OnlyInHomologUrl {
  slug: string;
  homologUrl: string;
}

export interface SitemapData {
  urls: SitemapUrl[];
  source: string;
}
