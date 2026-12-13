import { Alert, Share } from 'react-native';

const BASE_CSS = `
  @page { size: A4; margin: 12mm; }
  body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 10px; color: #0F172A; line-height: 1.35; font-size: 11px; }
  .header-title { text-align: center; font-size: 16px; font-weight: 800; text-transform: uppercase; margin-bottom: 4px; color: #0F172A; }
  .header-sub { text-align: center; font-size: 11px; color: #475569; margin-bottom: 14px; font-weight: 600; }
  table.report-table { width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 16px; }
  table.report-table th, table.report-table td { border: 1px solid #000000; padding: 5px 7px; text-align: left; font-size: 10.5px; }
  table.report-table th { background-color: #E2E8F0; color: #0F172A; font-weight: bold; text-align: center; }
  .row-red { background-color: #EF4444 !important; color: #FFFFFF !important; }
  .row-yellow { background-color: #FDE047 !important; color: #0F172A !important; font-weight: bold; }
  .sig-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  .sig-table td { border: 1px solid #000000; padding: 8px; text-align: center; font-size: 11px; }
  .sig-space { height: 50px; }
  .letter-container { max-width: 700px; margin: 0 auto; padding: 20px; border: 1px solid #CBD5E1; }
  .letter-header { font-size: 18px; font-weight: 800; text-align: center; text-decoration: underline; margin-bottom: 24px; }
`;

export async function printCustomHtml(title: string, htmlBody: string, textSummary: string) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Print = require('expo-print');
    if (Print && typeof Print.printAsync === 'function') {
      await Print.printAsync({
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <style>${BASE_CSS}</style>
            </head>
            <body>
              ${htmlBody}
            </body>
          </html>
        `,
      });
      return;
    }
  } catch (err) {
    console.warn('Print.printAsync error:', err);
  }

  try {
    await Share.share({
      title: `OPS Report - ${title}`,
      message: `*OPS Report - ${title}*\n\n${textSummary}\n\n_sisops-bsi.site_`,
    });
  } catch {
    Alert.alert('Cetak', 'Gagal memuat sistem cetak dokumen.');
  }
}

export async function printReport(title: string, contentHtml: string, textSummary: string) {
  await printCustomHtml(title, contentHtml, textSummary);
}

export async function printAbsensiReport(items: Array<{ name: string; date: string; timeIn: string; timeOut: string; status: string }>, month: string, year: string) {
  const rows = items
    .map((it) => {
      const st = (it.status || '').toLowerCase();
      let rowClass = '';
      if (st.includes('libur') || st.includes('merah') || st.includes('tidak hadir')) rowClass = 'row-red';
      else if (st.includes('izin') || st.includes('cuti')) rowClass = 'row-yellow';

      return `
      <tr class="${rowClass}">
        <td style="text-align: center;">${it.name || 'Rifqi'}</td>
        <td style="text-align: center;">${it.date}</td>
        <td style="text-align: center;">${st.includes('izin') || st.includes('libur') ? (it.status.toUpperCase()) : (it.timeIn || '—')}</td>
        <td style="text-align: center;">${st.includes('izin') || st.includes('libur') ? '' : (it.timeOut || '—')}</td>
      </tr>
    `;
    })
    .join('');

  const html = `
    <div class="header-title">DAILY ATTENDANCE</div>
    <div class="header-sub">Periode: ${month} ${year}</div>
    <table class="report-table">
      <thead>
        <tr>
          <th>First Name</th>
          <th>Record Date</th>
          <th>Earliest Time</th>
          <th>Latest Time</th>
        </tr>
      </thead>
      <tbody>
        ${rows || '<tr><td colspan="4" style="text-align: center;">Tidak ada data absensi.</td></tr>'}
      </tbody>
    </table>
  `;
  await printCustomHtml(`Absensi - ${month} ${year}`, html, `Absensi ${month} ${year} - ${items.length} data`);
}

function getIndonesianDayName(dateStr: string): string {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const parsed = new Date(dateStr);
  if (!Number.isNaN(parsed.getTime())) {
    return days[parsed.getDay()];
  }
  return '';
}

export async function printLemburReport(items: Array<{ name: string; date: string; timeIn: string; timeOut: string; status: string }>, month: string, year: string) {
  const rows = items
    .map((it, idx) => {
      const st = (it.status || '').toLowerCase();
      let rowClass = '';
      if (st.includes('libur') || st.includes('merah')) rowClass = 'row-red';
      else if (st.includes('izin') || st.includes('cuti')) rowClass = 'row-yellow';
      const dayName = getIndonesianDayName(it.date) || '-';

      return `
      <tr class="${rowClass}">
        <td style="text-align: center;">${idx + 1}</td>
        <td style="text-align: center;">${it.date}</td>
        <td style="text-align: center;">${dayName}</td>
        <td style="text-align: center;">${it.timeIn || '08:00'}</td>
        <td style="text-align: center;">${it.timeOut || '17:00'}</td>
        <td style="text-align: center;">8j 00m</td>
        <td style="text-align: center;">0j 00m</td>
        <td style="text-align: right;">Rp0</td>
        <td>${it.status}</td>
      </tr>
    `;
    })
    .join('');

  const html = `
    <div class="header-title">Daftar Lembur Karyawan</div>
    <div class="header-sub">Nama : Rifqi &nbsp;&nbsp;&nbsp; Periode : 16/${month}/2026 s/d 15/${month}/2026<br/>Jam kerja normal: 8 jam / hari &nbsp;&nbsp;&nbsp; Ketentuan lembur: Rp6.000/jam</div>
    <table class="report-table">
      <thead>
        <tr>
          <th>No</th>
          <th>Tanggal</th>
          <th>Hari</th>
          <th>Dari jam</th>
          <th>S.D. jam</th>
          <th>Jam kerja</th>
          <th>Lembur</th>
          <th>Jumlah</th>
          <th>Keterangan kegiatan</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;
  await printCustomHtml(`Lembur - ${month} ${year}`, html, `Lembur ${month} ${year}`);
}

export async function printLaporanReport(items: Array<{ title: string; problem: string; solution: string; category: string; date: string }>, month: string, year: string) {
  const shortMonthYear = `${month.slice(0, 3)} ${year.slice(-2)}`;
  const rows = items
    .map(
      (it, idx) => `
      <tr>
        <td style="text-align: center; width: 30px;">${idx + 1}</td>
        <td style="text-align: center; width: 60px;">${shortMonthYear}</td>
        <td style="width: 80px;">${it.date}</td>
        <td><strong>${it.title}</strong></td>
        <td>${it.problem}</td>
        <td>${it.solution}</td>
      </tr>
    `,
    )
    .join('');

  const html = `
    <div class="header-title">LAPORAN PEKERJAAN</div>
    <div class="header-sub">Periode: ${month} ${year}</div>
    <table class="report-table">
      <thead>
        <tr>
          <th>No.</th>
          <th>Bulan</th>
          <th>Tanggal</th>
          <th>Judul</th>
          <th>Detail Permasalahan</th>
          <th>Solusi</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;
  await printCustomHtml(`Laporan Pekerjaan - ${month} ${year}`, html, `Laporan ${month} ${year}`);
}

export async function printSuhuReport(room: string, items: Array<{ date: string; time: string; temperature: string; humidity: string; status: string; paraf: string }>, month: string, year: string) {
  const rows = items
    .map((it, idx) => {
      const st = (it.status || '').toLowerCase();
      let rowClass = '';
      if (st.includes('libur') || st.includes('merah')) rowClass = 'row-red';
      else if (st.includes('izin') || st.includes('cuti')) rowClass = 'row-yellow';

      const dayName = getIndonesianDayName(it.date);
      const dayDateLabel = dayName ? `${dayName}, ${it.date}` : it.date;

      return `
      <tr class="${rowClass}">
        <td style="text-align: center;">${idx + 1}</td>
        <td style="text-align: center;">${it.date}</td>
        <td style="text-align: center;">${dayDateLabel}</td>
        <td style="text-align: center;">${it.time || '12:00'}</td>
        <td style="text-align: center;">${it.temperature || '24.0°C'}</td>
        <td style="text-align: center;">${it.humidity || '50%'}</td>
        <td style="text-align: center;">✓</td>
        <td style="text-align: center;"></td>
        <td style="text-align: center;">${it.paraf || 'Admin'}</td>
      </tr>
    `;
    })
    .join('');

  const html = `
    <div class="header-title">Pengecekan Bulanan Suhu Ruang Server (${room})</div>
    <div class="header-sub">${month} ${year}</div>
    <table class="report-table">
      <thead>
        <tr>
          <th rowspan="2" style="width: 30px;">No.</th>
          <th rowspan="2" style="width: 80px;">Tanggal</th>
          <th rowspan="2">Hari / Tanggal</th>
          <th rowspan="2" style="width: 50px;">Jam</th>
          <th style="width: 90px;">Suhu<br/>(Low 18°C - High 27°C)</th>
          <th rowspan="2" style="width: 70px;">Kelembaban</th>
          <th colspan="2">Keterangan</th>
          <th rowspan="2" style="width: 60px;">Paraf</th>
        </tr>
        <tr>
          <th>Normal</th>
          <th>Abnormal</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
    <table class="sig-table">
      <tr>
        <td style="width: 40%;">Catatan:<br/><br/></td>
        <td style="width: 30%;">Pengecekan di Server<br/><div class="sig-space"></div><strong>Rifqi Muhammad A</strong></td>
        <td style="width: 30%;">Approval<br/><div class="sig-space"></div><strong>Yuna Sukmana</strong></td>
      </tr>
    </table>
  `;
  await printCustomHtml(`Suhu Server ${room} - ${month} ${year}`, html, `Suhu ${room} ${month} ${year}`);
}

export async function printReimbursementDoc(item: { nomor: string; date: string; title: string; total: string }) {
  const html = `
    <div class="letter-container">
      <div class="letter-header">Surat Permohonan Reimbursement</div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
        <div>Kepada Yth.<br/><strong>Bapak Yuna Sukmana</strong></div>
        <div style="text-align: right;">Jakarta, ${item.date || '18 November 2026'}</div>
      </div>
      <p>Melalui surat ini saya:</p>
      <table style="width: 100%; margin-bottom: 16px;">
        <tr><td style="width: 100px;">Nama</td><td>: Rifqi Muhammad Athallah</td></tr>
        <tr><td>Jabatan</td><td>: Team Management Services</td></tr>
      </table>
      <p>Sehubungan dengan kebutuhan kantor, dibawah ini rincian harganya:</p>
      <table class="report-table">
        <thead>
          <tr>
            <th style="width: 40px; text-align: center;">No</th>
            <th>Nama</th>
            <th style="width: 80px; text-align: center;">Jumlah</th>
            <th style="width: 120px; text-align: right;">Harga</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align: center;">1</td>
            <td>${item.title}</td>
            <td style="text-align: center;">1 pcs</td>
            <td style="text-align: right;">${item.total}</td>
          </tr>
          <tr>
            <td colspan="3" style="text-align: right; font-weight: bold;">TOTAL HARGA</td>
            <td style="text-align: right; font-weight: bold; color: #0A48C4;">${item.total}</td>
          </tr>
        </tbody>
      </table>
      <p style="margin-top: 20px;">Demikian hal ini kami sampaikan, mohon persetujuan Bapak. Terima kasih atas waktu dan perhatian Bapak.</p>
      <div style="text-align: right; margin-top: 40px;">
        Hormat Kami,<br/><strong>Team Management Services</strong>
        <div style="height: 50px;"></div>
        <strong>Rifqi Muhammad Athallah</strong>
      </div>
    </div>
  `;
  await printCustomHtml(`Reimbursement - ${item.nomor}`, html, `Reimbursement ${item.title} - ${item.total}`);
}

export async function printPengajuanDoc(item: { nomor: string; date: string; title: string; total: string }) {
  const html = `
    <div class="letter-container">
      <div class="letter-header">Surat Pengajuan Barang</div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
        <div>Kepada Yth.<br/><strong>Manajer terkait</strong></div>
        <div style="text-align: right;">Jakarta, ${item.date || '15 November 2026'}</div>
      </div>
      <p>Melalui surat ini saya:</p>
      <table style="width: 100%; margin-bottom: 16px;">
        <tr><td style="width: 100px;">Nama</td><td>: Rifqi Muhammad Athallah</td></tr>
        <tr><td>No. Telp</td><td>: 085156316217</td></tr>
      </table>
      <p><strong>Keperluan:</strong> Operasional teknis</p>
      <table class="report-table">
        <thead>
          <tr>
            <th style="width: 40px; text-align: center;">No</th>
            <th>Barang / jasa</th>
            <th style="width: 80px; text-align: center;">Jumlah</th>
            <th style="width: 100px; text-align: right;">Harga satuan</th>
            <th style="width: 100px; text-align: right;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align: center;">1</td>
            <td>${item.title}</td>
            <td style="text-align: center;">1 pcs</td>
            <td style="text-align: right;">${item.total}</td>
            <td style="text-align: right;">${item.total}</td>
          </tr>
          <tr>
            <td colspan="4" style="text-align: right; font-weight: bold;">ESTIMASI TOTAL</td>
            <td style="text-align: right; font-weight: bold; color: #0A48C4;">${item.total}</td>
          </tr>
        </tbody>
      </table>
      <p style="margin-top: 20px;">Demikian pengajuan ini dibuat untuk diproses dan disetujui.</p>
      <div style="text-align: right; margin-top: 40px;">
        Pemohon,
        <div style="height: 50px;"></div>
        <strong>Rifqi Muhammad Athallah</strong>
      </div>
    </div>
  `;
  await printCustomHtml(`Pengajuan Barang - ${item.nomor}`, html, `Pengajuan ${item.title} - ${item.total}`);
}

export async function printInternetReport(items: Array<{ date: string; area: string; activity: string; time: string; status: string; notes: string }>, month: string, year: string) {
  const rows = items
    .map(
      (it, idx) => `
      <tr>
        <td style="text-align: center; width: 30px;">${idx + 1}</td>
        <td style="text-align: center; width: 70px;">${it.date}</td>
        <td style="text-align: center; width: 70px;">${it.area}</td>
        <td>${it.activity}</td>
        <td style="text-align: center; width: 50px;">${it.time || '08:30'}</td>
        <td style="text-align: center; width: 40px;">${it.status || 'Up'}</td>
        <td>${it.notes || 'Kondisi internet terpantau aman'}</td>
        <td style="text-align: center; width: 40px;">—</td>
      </tr>
    `,
    )
    .join('');

  const html = `
    <div class="header-title">WEEKLY CHECKLIST INTERNET</div>
    <div class="header-sub">Periode: ${month} 2026 &nbsp;&nbsp; Dicetak: ${new Date().toLocaleDateString('id-ID')}</div>
    <table class="report-table">
      <thead>
        <tr>
          <th>No.</th>
          <th>Tanggal</th>
          <th>Lokasi</th>
          <th>Kegiatan</th>
          <th>Jam</th>
          <th>Status</th>
          <th>Keterangan</th>
          <th>Paraf</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
    <table class="sig-table">
      <tr>
        <td style="width: 40%;">Catatan:<br/><br/></td>
        <td style="width: 30%;">Pengecekan di Tempat<br/><div class="sig-space"></div><strong>Rifqi Muhammad A</strong></td>
        <td style="width: 30%;">Approval<br/><div class="sig-space"></div><strong>Yuna Sukmana</strong></td>
      </tr>
    </table>
  `;
  await printCustomHtml(`Weekly Checklist Internet - ${month} ${year}`, html, `Weekly Internet ${month} ${year}`);
}
