import axios from 'axios';
import { parseString } from 'xml2js';
import { SitemapUrl, SitemapData } from './types';

const parseXml = (xml: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    parseString(xml, { explicitArray: false, mergeAttrs: true }, (err, result) => {
      if (err) {
        reject(err);
      } else {
        resolve(result);
      }
    });
  });
};

const extractUrlsFromSitemap = (sitemapData: any): SitemapUrl[] => {
  const urls: SitemapUrl[] = [];

  if (sitemapData.urlset && sitemapData.urlset.url) {
    const urlEntries = Array.isArray(sitemapData.urlset.url)
      ? sitemapData.urlset.url
      : [sitemapData.urlset.url];

    urlEntries.forEach((entry: any) => {
      if (entry.loc) {
        urls.push({
          loc: Array.isArray(entry.loc) ? entry.loc[0] : entry.loc,
          lastmod: entry.lastmod ? (Array.isArray(entry.lastmod) ? entry.lastmod[0] : entry.lastmod) : undefined,
          changefreq: entry.changefreq ? (Array.isArray(entry.changefreq) ? entry.changefreq[0] : entry.changefreq) : undefined,
          priority: entry.priority ? (Array.isArray(entry.priority) ? entry.priority[0] : entry.priority) : undefined,
        });
      }
    });
  }

  if (sitemapData.sitemapindex && sitemapData.sitemapindex.sitemap) {
    const sitemapEntries = Array.isArray(sitemapData.sitemapindex.sitemap)
      ? sitemapData.sitemapindex.sitemap
      : [sitemapData.sitemapindex.sitemap];

    sitemapEntries.forEach((entry: any) => {
      if (entry.loc) {
        urls.push({
          loc: Array.isArray(entry.loc) ? entry.loc[0] : entry.loc,
        });
      }
    });
  }

  return urls;
};

export const fetchSitemap = async (sitemapUrl: string): Promise<SitemapData> => {
  try {
    const response = await axios.get(sitemapUrl, {
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const parsedData = await parseXml(response.data);
    const urls = extractUrlsFromSitemap(parsedData);

    return {
      urls,
      source: sitemapUrl,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`Erro ao buscar sitemap ${sitemapUrl}: ${error.message}`);
    }
    throw error;
  }
};

export const fetchMultipleSitemaps = async (
  baseUrl: string,
  count: number
): Promise<SitemapUrl[]> => {
  const allUrls: SitemapUrl[] = [];
  const baseName = baseUrl.replace(/\.xml$/, '');
  
  for (let i = 1; i <= count; i++) {
    const url = i === 1 ? baseUrl : `${baseName}${i}.xml`;
    try {
      const data = await fetchSitemap(url);
      allUrls.push(...data.urls);
    } catch (error) {
      console.warn(`Aviso: Não foi possível buscar ${url}:`, error);
    }
  }

  return allUrls;
};

export const extractSlug = (url: string): string => {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname.replace(/\/$/, '');
    const segments = pathname.split('/').filter(Boolean);
    return segments.length > 0 ? segments[segments.length - 1] : '';
  } catch {
    const pathname = url.replace(/\/$/, '');
    const segments = pathname.split('/').filter(Boolean);
    return segments.length > 0 ? segments[segments.length - 1] : '';
  }
};

export const extractDomain = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace(/^www\./, '');
  } catch {
    return 'sitemap';
  }
};
