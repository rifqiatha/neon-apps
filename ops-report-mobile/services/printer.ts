import { Alert, NativeModules, Share } from 'react-native';

export async function printReport(title: string, contentHtml: string, textSummary: string) {
  const hasExpoPrint = Boolean(
    NativeModules.ExpoPrint ||
      NativeModules.ExponentPrint ||
      (typeof globalThis !== 'undefined' && (globalThis as unknown as Record<string, unknown>).ExpoPrint),
  );

  if (hasExpoPrint) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Print = require('expo-print');
      if (Print && typeof Print.printAsync === 'function') {
        await Print.printAsync({
          html: `
            <html>
              <head>
                <style>
                  body { font-family: Helvetica, Arial, sans-serif; padding: 24px; color: #0F172A; }
                  h1 { font-size: 20px; border-bottom: 2px solid #0F62FE; padding-bottom: 8px; margin-bottom: 16px; }
                  .row { margin-bottom: 12px; border-bottom: 1px solid #E2E8F0; padding-bottom: 8px; }
                  .label { font-size: 11px; font-weight: bold; color: #64748B; text-transform: uppercase; }
                  .value { font-size: 14px; margin-top: 4px; font-weight: 600; }
                </style>
              </head>
              <body>
                <h1>OPS Report - ${title}</h1>
                ${contentHtml}
                <p style="margin-top: 30px; font-size: 10px; color: #94A3B8;">Dicetak dari OPS Report Mobile · sisops-bsi.site</p>
              </body>
            </html>
          `,
        });
        return;
      }
    } catch {
      // Fallback to Share API if require fails
    }
  }

  // Universal safe fallback for Expo Go and all devices
  try {
    await Share.share({
      title: `OPS Report - ${title}`,
      message: `*OPS Report - ${title}*\n\n${textSummary}\n\n_sisops-bsi.site_`,
    });
  } catch {
    Alert.alert('Cetak / Bagikan', 'Gagal membagikan atau mencetak dokumen.');
  }
}
