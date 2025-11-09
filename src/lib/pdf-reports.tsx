import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  title: {
    fontSize: 20,
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  label: {
    width: 150,
    fontWeight: 'bold',
  },
  value: {
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1pt solid #ccc',
    paddingVertical: 5,
  },
  tableHeader: {
    backgroundColor: '#f0f0f0',
    fontWeight: 'bold',
  },
  tableCell: {
    flex: 1,
    padding: 5,
  },
});

export function MonthlyReport({ data, month }: { data: any; month: string }) {
  const monthName = new Date(month + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Laporan Bulanan</Text>
        <Text style={{ marginBottom: 20, textAlign: 'center' }}>
          Bulan: {monthName}
        </Text>

        <View style={styles.section}>
          <Text style={styles.subtitle}>Ringkasan Kegiatan</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Total Tugas Harian:</Text>
            <Text style={styles.value}>{data.tasks.length}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Tugas Selesai:</Text>
            <Text style={styles.value}>{data.tasks.filter((t: any) => t.done).length}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Total Jadwal:</Text>
            <Text style={styles.value}>{data.schedules.length}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Total Supervisi:</Text>
            <Text style={styles.value}>{data.supervisions.length}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Total Tugas Tambahan:</Text>
            <Text style={styles.value}>{data.extraTasks.length}</Text>
          </View>
        </View>

        {data.tasks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.subtitle}>Tugas Harian</Text>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={[styles.tableCell, { flex: 2 }]}>Judul</Text>
              <Text style={styles.tableCell}>Kategori</Text>
              <Text style={styles.tableCell}>Tanggal</Text>
              <Text style={styles.tableCell}>Status</Text>
            </View>
            {data.tasks.map((task: any, idx: number) => (
              <View key={idx} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>{task.title}</Text>
                <Text style={styles.tableCell}>{task.category}</Text>
                <Text style={styles.tableCell}>
                  {new Date(task.date).toLocaleDateString('id-ID')}
                </Text>
                <Text style={styles.tableCell}>{task.done ? 'Selesai' : 'Belum'}</Text>
              </View>
            ))}
          </View>
        )}

        {data.supervisions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.subtitle}>Kegiatan Supervisi</Text>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={[styles.tableCell, { flex: 2 }]}>Sekolah</Text>
              <Text style={styles.tableCell}>Jenis</Text>
              <Text style={styles.tableCell}>Tanggal</Text>
            </View>
            {data.supervisions.map((sup: any, idx: number) => (
              <View key={idx} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>{sup.school.name}</Text>
                <Text style={styles.tableCell}>{sup.type}</Text>
                <Text style={styles.tableCell}>
                  {new Date(sup.date).toLocaleDateString('id-ID')}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}

export function AnnualReport({ data, year }: { data: any; year: string }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>Laporan Tahunan</Text>
        <Text style={{ marginBottom: 20, textAlign: 'center' }}>
          Tahun: {year}
        </Text>

        <View style={styles.section}>
          <Text style={styles.subtitle}>Ringkasan Kegiatan Tahunan</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Total Tugas Harian:</Text>
            <Text style={styles.value}>{data.totalTasks}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Total Jadwal:</Text>
            <Text style={styles.value}>{data.totalSchedules}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Total Supervisi:</Text>
            <Text style={styles.value}>{data.totalSupervisions}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Total Tugas Tambahan:</Text>
            <Text style={styles.value}>{data.totalExtraTasks}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.subtitle}>Rekap Bulanan</Text>
          {data.monthlyData.map((month: any, idx: number) => (
            <View key={idx} style={{ marginBottom: 10, padding: 10, backgroundColor: '#f9f9f9' }}>
              <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>
                {new Date(month.month + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
              </Text>
              <Text>Tugas: {month.tasks} | Jadwal: {month.schedules} | Supervisi: {month.supervisions} | Tugas Tambahan: {month.extraTasks}</Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}

