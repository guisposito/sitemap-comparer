import { NextRequest, NextResponse } from 'next/server';
import { fetchSitemap, fetchMultipleSitemaps, extractDomain } from '@/lib/sitemapParser';
import { compareSitemaps } from '@/lib/comparer';
import { generateExcel } from '@/lib/excelGenerator';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      productionUrl, 
      homologationUrl, 
      useMultipleProd, 
      useMultipleHomolog,
      prodCount,
      homologCount 
    } = body;

    if (!productionUrl || !homologationUrl) {
      return NextResponse.json(
        { error: 'URLs de produção e homologação são obrigatórias' },
        { status: 400 }
      );
    }

    let productionUrls;
    let homologationUrls;

    if (useMultipleProd && prodCount > 1) {
      productionUrls = await fetchMultipleSitemaps(productionUrl, prodCount);
    } else {
      const data = await fetchSitemap(productionUrl);
      productionUrls = data.urls;
    }

    if (useMultipleHomolog && homologCount > 1) {
      homologationUrls = await fetchMultipleSitemaps(homologationUrl, homologCount);
    } else {
      const data = await fetchSitemap(homologationUrl);
      homologationUrls = data.urls;
    }

    const comparisonResult = compareSitemaps(productionUrls, homologationUrls);

    const prodDomain = extractDomain(productionUrl);
    const homologDomain = extractDomain(homologationUrl);
    const filename = `comparacao-${prodDomain}-vs-${homologDomain}`;

    const excelBuffer = generateExcel(comparisonResult, filename);

    return NextResponse.json({
      success: true,
      stats: comparisonResult.stats,
      results: {
        missing: comparisonResult.missing,
        duplicates: comparisonResult.duplicates,
        onlyInHomolog: comparisonResult.onlyInHomolog,
      },
      excel: excelBuffer.toString('base64'),
      filename: `${filename}.xlsx`,
    });
  } catch (error) {
    console.error('Erro ao comparar sitemaps:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
