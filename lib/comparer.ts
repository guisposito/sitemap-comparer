import { SitemapUrl, ComparisonResult, MissingUrl, DuplicateUrl, OnlyInHomologUrl } from './types';
import { extractSlug } from './sitemapParser';

const isLikelyDuplicate = (slug: string): boolean => {
  const duplicatePattern = /-\d+$/;
  const match = slug.match(duplicatePattern);
  
  if (!match) return false;
  
  const suffix = match[0];
  const number = parseInt(suffix.substring(1));
  
  if (number > 100) return false;
  
  if (number >= 1900 && number <= 2100) return false;
  
  const baseSlug = slug.replace(duplicatePattern, '');
  
  if (baseSlug.match(/\d{4}$/)) return false;
  
  if (baseSlug.length < 3) return false;
  
  if (baseSlug.match(/lei-\d+$/i)) return false;
  
  if (baseSlug.match(/-\d{4,}$/)) return false;
  
  return true;
};

export const compareSitemaps = (
  productionUrls: SitemapUrl[],
  homologationUrls: SitemapUrl[]
): ComparisonResult => {
  const prodSlugMap = new Map<string, SitemapUrl>();
  const homologSlugMap = new Map<string, SitemapUrl>();

  productionUrls.forEach((url) => {
    const slug = extractSlug(url.loc);
    if (slug && !prodSlugMap.has(slug)) {
      prodSlugMap.set(slug, url);
    }
  });

  homologationUrls.forEach((url) => {
    const slug = extractSlug(url.loc);
    if (slug && !homologSlugMap.has(slug)) {
      homologSlugMap.set(slug, url);
    }
  });

  const missing: MissingUrl[] = [];
  const duplicates: DuplicateUrl[] = [];
  const onlyInHomolog: OnlyInHomologUrl[] = [];
  let matchedCount = 0;

  prodSlugMap.forEach((prodUrl, slug) => {
    if (!homologSlugMap.has(slug)) {
      missing.push({
        slug,
        productionUrl: prodUrl.loc,
      });
    } else {
      matchedCount++;
    }
  });

  homologationUrls.forEach((homologUrl) => {
    const slug = extractSlug(homologUrl.loc);
    
    if (isLikelyDuplicate(slug)) {
      const baseSlug = slug.replace(/-\d+$/, '');
      const prodUrl = prodSlugMap.get(baseSlug) || prodSlugMap.get(slug);
      
      duplicates.push({
        slug,
        homologUrl: homologUrl.loc,
        productionUrl: prodUrl?.loc,
        basePath: baseSlug,
      });
    }
  });

  homologSlugMap.forEach((homologUrl, slug) => {
    if (!prodSlugMap.has(slug) && !isLikelyDuplicate(slug)) {
      onlyInHomolog.push({
        slug,
        homologUrl: homologUrl.loc,
      });
    }
  });

  return {
    missing,
    duplicates,
    onlyInHomolog,
    stats: {
      totalProduction: productionUrls.length,
      totalHomologation: homologationUrls.length,
      missingCount: missing.length,
      duplicateCount: duplicates.length,
      matchedCount,
      onlyInHomologCount: onlyInHomolog.length,
    },
  };
};
