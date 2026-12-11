import { Alert, Share } from 'react-native';

export async function printReport(title: string, contentHtml: string, textSummary: string) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Print = require('expo-print');
    if (Print && typeof Print.printAsync === 'function') {
      await Print.printAsync({
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
              <style>
                @page { size: A4; margin: 15mm; }
                body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 10px; color: #0F172A; line-height: 1.4; }
                .header-bar { border-bottom: 2px solid #0A48C4; padding-bottom: 10px; margin-bottom: 16px; }
                .brand { font-size: 20px; font-weight: 800; color: #0A48C4; letter-spacing: -0.5px; }
                .subbrand { font-size: 11px; color: #64748B; font-weight: 600; margin-top: 2px; }
                .doc-title { font-size: 16px; font-weight: 800; color: #1E293B; margin-bottom: 10px; }
                .report-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
                .report-table th { background-color: #F1F5F9; color: #1E293B; font-size: 11px; font-weight: bold; text-transform: uppercase; padding: 8px 10px; border: 1px solid #CBD5E1; text-align: left; }
                .report-table td { font-size: 11px; padding: 8px 10px; border: 1px solid #E2E8F0; color: #0F172A; vertical-align: top; }
                .badge { display: inline-block; padding: 3px 7px; border-radius: 4px; font-size: 10px; font-weight: bold; }
                .footer { margin-top: 30px; border-top: 1px solid #E2E8F0; padding-top: 10px; font-size: 10px; color: #94A3B8; }
              </style>
            </head>
            <body>
              <div class="header-bar">
                <div class="brand">SISOPS BSI</div>
                <div class="subbrand">Sistem Informasi Operasional Terpadu · sisops-bsi.site</div>
              </div>
              <div class="doc-title">${title}</div>
              ${contentHtml}
              <div class="footer">
                Dokumen resmi dicetak secara otomatis dari sistem operasional sisops-bsi.site
              </div>
            </body>
          </html>
        `,
      });
      return;
    }
  } catch (err) {
    console.warn('Print.printAsync execution error:', err);
  }

  // Fallback to share sheet if system print fails
  try {
    await Share.share({
      title: `OPS Report - ${title}`,
      message: `*OPS Report - ${title}*\n\n${textSummary}\n\n_sisops-bsi.site_`,
    });
  } catch {
    Alert.alert('Cetak Dokumen', 'Gagal memuat sistem pencetakan dokumen.');
  }
}
