import * as XLSX from 'xlsx';
import { ComparisonResult } from './types';

export const generateExcel = (result: ComparisonResult, filename: string = 'comparacao-sitemaps'): Buffer => {
  const workbook = XLSX.utils.book_new();

  const summaryData = [
    { Métrica: 'Total URLs Produção', Valor: result.stats.totalProduction },
    { Métrica: 'Total URLs Homologação', Valor: result.stats.totalHomologation },
    { Métrica: 'URLs Correspondentes', Valor: result.stats.matchedCount },
    { Métrica: 'URLs Faltando no Homolog', Valor: result.stats.missingCount },
    { Métrica: 'URLs Apenas no Homolog', Valor: result.stats.onlyInHomologCount },
    { Métrica: 'URLs com Duplicata (-2)', Valor: result.stats.duplicateCount },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  summarySheet['!cols'] = [{ wch: 30 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Resumo');

  const missingData = result.missing.map((item) => ({
    Slug: item.slug,
    'URL Produção': item.productionUrl,
  }));
  const missingSheet = XLSX.utils.json_to_sheet(missingData);
  missingSheet['!cols'] = [{ wch: 50 }, { wch: 80 }];
  XLSX.utils.book_append_sheet(workbook, missingSheet, 'Faltantes no Homolog');

  const onlyInHomologData = result.onlyInHomolog.map((item) => ({
    Slug: item.slug,
    'URL Homologação': item.homologUrl,
  }));
  const onlyInHomologSheet = XLSX.utils.json_to_sheet(onlyInHomologData);
  onlyInHomologSheet['!cols'] = [{ wch: 50 }, { wch: 80 }];
  XLSX.utils.book_append_sheet(workbook, onlyInHomologSheet, 'Apenas no Homolog');

  const duplicatesData = result.duplicates.map((item) => ({
    Slug: item.slug,
    'Slug Base': item.basePath || '',
    'URL Homologação': item.homologUrl,
    'URL Produção': item.productionUrl || 'Não encontrada',
  }));
  const duplicatesSheet = XLSX.utils.json_to_sheet(duplicatesData);
  duplicatesSheet['!cols'] = [{ wch: 50 }, { wch: 50 }, { wch: 80 }, { wch: 80 }];
  XLSX.utils.book_append_sheet(workbook, duplicatesSheet, 'Duplicatas (-2)');

  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
};
