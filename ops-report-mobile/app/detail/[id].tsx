import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert, Share } from 'react-native';
import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Edit3, Printer } from 'lucide-react-native';
import { Card, EmptyState, FormModal } from '../../components';
import { useAppState } from '../../hooks/useAppState';
import { useAppStore } from '../../store/state';
import { COLORS } from '../../constants/colors';

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel} numberOfLines={1}>{label}</Text>
      <Text style={styles.fieldValue}>{value || '—'}</Text>
    </View>
  );
}

export default function DetailScreen() {
  const router = useRouter();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const { normalized } = useAppState();
  const updateReimbursementItem = useAppStore((state) => state.updateReimbursementItem);
  const updateRequestItem = useAppStore((state) => state.updateRequestItem);
  const updateWorkItem = useAppStore((state) => state.updateWorkItem);

  const [editModalVisible, setEditModalVisible] = useState(false);

  const [kind, rawIndex] = String(id).split('-');
  const index = Number(rawIndex);

  const attendance = normalized?.attendance ?? [];
  const work = normalized?.work ?? [];
  const reimbursement = normalized?.reimbursement ?? [];
  const items = normalized?.items ?? [];

  const handlePrint = async (title: string, contentHtml: string, textSummary: string) => {
    try {
      const Print = await import('expo-print');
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
      // Fallback if native ExpoPrint is not compiled into active client
    }

    try {
      await Share.share({
        title: `OPS Report - ${title}`,
        message: `*OPS Report - ${title}*\n\n${textSummary}\n\n_sisops-bsi.site_`,
      });
    } catch {
      Alert.alert('Cetak / Bagikan', 'Gagal membagikan atau mencetak dokumen.');
    }
  };

  const header = (title: string, onEdit?: () => void, onPrint?: () => void) => (
    <View style={styles.header}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
        style={styles.back}
      >
        <ArrowLeft size={20} color={COLORS.primary} strokeWidth={2.3} />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      <View style={styles.headerActions}>
        {onEdit ? (
          <TouchableOpacity style={styles.actionBtn} onPress={onEdit} accessibilityLabel="Edit Data">
            <Edit3 size={18} color={COLORS.primary} strokeWidth={2.2} />
          </TouchableOpacity>
        ) : null}
        {onPrint ? (
          <TouchableOpacity style={styles.actionBtn} onPress={onPrint} accessibilityLabel="Cetak Print Out">
            <Printer size={18} color={COLORS.success} strokeWidth={2.2} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );

  if (kind === 'attendance' && Number.isInteger(index) && attendance[index]) {
    const item = attendance[index];
    const printHtml = `
      <div class="row"><div class="label">Nama Karyawan</div><div class="value">${item.name}</div></div>
      <div class="row"><div class="label">Tanggal</div><div class="value">${item.date}</div></div>
      <div class="row"><div class="label">Jam Masuk</div><div class="value">${item.timeIn || '—'}</div></div>
      <div class="row"><div class="label">Jam Pulang</div><div class="value">${item.timeOut || '—'}</div></div>
      <div class="row"><div class="label">Status</div><div class="value">${item.status}</div></div>
    `;
    const textSummary = `Nama: ${item.name}\nTanggal: ${item.date}\nJam Masuk: ${item.timeIn || '—'}\nJam Pulang: ${item.timeOut || '—'}\nStatus: ${item.status}`;
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          {header('Detail Absensi', undefined, () => handlePrint('Absensi Karyawan', printHtml, textSummary))}
          <Card padding={18}>
            <DetailField label="Nama Karyawan" value={item.name} />
            <DetailField label="Tanggal" value={item.date} />
            <DetailField label="Jam Masuk" value={item.timeIn || '—'} />
            <DetailField label="Jam Pulang" value={item.timeOut || '—'} />
            <DetailField label="Status Kehadiran" value={item.status || '—'} />
          </Card>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (kind === 'work' && Number.isInteger(index) && work[index]) {
    const item = work[index];
    const printHtml = `
      <div class="row"><div class="label">Judul Pekerjaan</div><div class="value">${item.title}</div></div>
      <div class="row"><div class="label">Kategori</div><div class="value">${item.category}</div></div>
      <div class="row"><div class="label">Tanggal</div><div class="value">${item.date}</div></div>
      <div class="row"><div class="label">Permasalahan</div><div class="value">${item.problem}</div></div>
      <div class="row"><div class="label">Solusi / Tindak Lanjut</div><div class="value">${item.solution}</div></div>
    `;
    const textSummary = `Judul: ${item.title}\nKategori: ${item.category}\nTanggal: ${item.date}\nMasalah: ${item.problem}\nSolusi: ${item.solution}`;
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          {header(
            'Detail Laporan',
            () => setEditModalVisible(true),
            () => handlePrint('Laporan Pekerjaan', printHtml, textSummary),
          )}
          <Card padding={18}>
            <DetailField label="Judul Pekerjaan" value={item.title} />
            <DetailField label="Kategori" value={item.category || '—'} />
            <DetailField label="Tanggal" value={item.date || '—'} />
            <DetailField label="Permasalahan" value={item.problem || '—'} />
            <DetailField label="Solusi / Tindak Lanjut" value={item.solution || '—'} />
          </Card>
        </ScrollView>
        <FormModal
          visible={editModalVisible}
          onClose={() => setEditModalVisible(false)}
          onSubmit={async (data) => {
            await updateWorkItem(index, {
              title: data.title,
              category: data.category || item.category,
              problem: data.problem,
              solution: data.solution,
            });
          }}
          title="Edit Laporan Pekerjaan"
          subtitle="Perbarui detail laporan operasional"
          fields={[
            { key: 'title', label: 'Judul Pekerjaan', initialValue: item.title, required: true },
            {
              key: 'category',
              label: 'Kategori',
              type: 'chip',
              chipOptions: ['Lain-lain', 'Access Control', 'Server', 'IP-PBX', 'CCTV', 'Network'],
              initialValue: item.category || 'Lain-lain',
            },
            { key: 'problem', label: 'Detail Masalah', initialValue: item.problem, multiline: true },
            { key: 'solution', label: 'Solusi / Tindakan', initialValue: item.solution, multiline: true },
          ]}
        />
      </SafeAreaView>
    );
  }

  if (kind === 'reimburse' && Number.isInteger(index) && reimbursement[index]) {
    const item = reimbursement[index];
    const printHtml = `
      <div class="row"><div class="label">Nomor Pengajuan</div><div class="value">${item.nomor}</div></div>
      <div class="row"><div class="label">Tanggal</div><div class="value">${item.tanggal}</div></div>
      <div class="row"><div class="label">Pemohon</div><div class="value">${item.nama}</div></div>
      <div class="row"><div class="label">Keterangan / Rincian Item</div><div class="value">${item.keterangan}</div></div>
      <div class="row"><div class="label">Nominal Total</div><div class="value">${item.total}</div></div>
      <div class="row"><div class="label">Status</div><div class="value">${item.status}</div></div>
    `;
    const textSummary = `Nomor: ${item.nomor}\nTanggal: ${item.tanggal}\nPemohon: ${item.nama}\nKeterangan/Item: ${item.keterangan}\nTotal: ${item.total}\nStatus: ${item.status}`;
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          {header(
            'Detail Reimbursement',
            () => setEditModalVisible(true),
            () => handlePrint('Reimbursement', printHtml, textSummary),
          )}
          <Card padding={18}>
            <DetailField label="Nomor Pengajuan" value={item.nomor || '—'} />
            <DetailField label="Tanggal" value={item.tanggal || '—'} />
            <DetailField label="Pemohon" value={item.nama || '—'} />
            <DetailField label="Keterangan / Rincian Item" value={item.keterangan || '—'} />
            <DetailField label="Nominal Total" value={item.total || '—'} />
            <DetailField label="Status" value={item.status || '—'} />
          </Card>
        </ScrollView>
        <FormModal
          visible={editModalVisible}
          onClose={() => setEditModalVisible(false)}
          onSubmit={async (data) => {
            await updateReimbursementItem(index, {
              nama: data.nama,
              keterangan: data.keterangan,
              total: data.total,
              status: data.status || item.status,
            });
          }}
          title="Edit Reimbursement"
          subtitle="Perbarui klaim pembayaran operasional"
          fields={[
            { key: 'nama', label: 'Nama Pemohon', initialValue: item.nama, required: true },
            { key: 'keterangan', label: 'Keterangan / Banyak Item', initialValue: item.keterangan, multiline: true, required: true },
            { key: 'total', label: 'Nominal Total (Rp)', initialValue: item.total.replace(/[^0-9]/g, ''), keyboardType: 'numeric', required: true },
            {
              key: 'status',
              label: 'Status Pengajuan',
              type: 'chip',
              chipOptions: ['Menunggu', 'Disetujui', 'Ditolak'],
              initialValue: item.status || 'Menunggu',
            },
          ]}
        />
      </SafeAreaView>
    );
  }

  if (kind === 'request' && Number.isInteger(index) && items[index]) {
    const item = items[index];
    const printHtml = `
      <div class="row"><div class="label">Nomor Pengajuan</div><div class="value">${item.nomor}</div></div>
      <div class="row"><div class="label">Tanggal</div><div class="value">${item.tanggal}</div></div>
      <div class="row"><div class="label">Nama Barang / Daftar Item</div><div class="value">${item.barang}</div></div>
      <div class="row"><div class="label">Jumlah / Qty</div><div class="value">${item.jumlah}</div></div>
      <div class="row"><div class="label">Keperluan</div><div class="value">${item.keperluan}</div></div>
      <div class="row"><div class="label">Status</div><div class="value">${item.status}</div></div>
    `;
    const textSummary = `Nomor: ${item.nomor}\nTanggal: ${item.tanggal}\nBarang: ${item.barang}\nJumlah: ${item.jumlah}\nKeperluan: ${item.keperluan}\nStatus: ${item.status}`;
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          {header(
            'Detail Pengajuan Barang',
            () => setEditModalVisible(true),
            () => handlePrint('Pengajuan Barang', printHtml, textSummary),
          )}
          <Card padding={18}>
            <DetailField label="Nomor Pengajuan" value={item.nomor || '—'} />
            <DetailField label="Tanggal" value={item.tanggal || '—'} />
            <DetailField label="Nama Barang / Daftar Item" value={item.barang || '—'} />
            <DetailField label="Jumlah / Qty" value={item.jumlah || '—'} />
            <DetailField label="Keperluan" value={item.keperluan || '—'} />
            <DetailField label="Status" value={item.status || '—'} />
          </Card>
        </ScrollView>
        <FormModal
          visible={editModalVisible}
          onClose={() => setEditModalVisible(false)}
          onSubmit={async (data) => {
            await updateRequestItem(index, {
              barang: data.barang,
              jumlah: data.jumlah,
              keperluan: data.keperluan,
              status: data.status || item.status,
            });
          }}
          title="Edit Pengajuan Barang"
          subtitle="Perbarui daftar permintaan barang"
          fields={[
            { key: 'barang', label: 'Nama Barang / Daftar Item', initialValue: item.barang, multiline: true, required: true },
            { key: 'jumlah', label: 'Jumlah / Qty', initialValue: item.jumlah, required: true },
            { key: 'keperluan', label: 'Keperluan', initialValue: item.keperluan, multiline: true, required: true },
            {
              key: 'status',
              label: 'Status Pengajuan',
              type: 'chip',
              chipOptions: ['Menunggu', 'Disetujui', 'Ditolak'],
              initialValue: item.status || 'Menunggu',
            },
          ]}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.content}>{header('Detail')}</View>
        <EmptyState message="Data tidak ditemukan atau telah berubah." />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 18, gap: 10 },
  back: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    flexShrink: 0,
  },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text, flex: 1, minWidth: 0 },
  headerActions: { flexDirection: 'row', gap: 8, flexShrink: 0 },
  actionBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  field: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  fieldValue: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 22,
  },
});
