'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Download } from 'lucide-react';

export default function ReportsPage() {
  const [reportType, setReportType] = useState<'monthly' | 'annual'>('monthly');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (reportType === 'monthly') {
        params.append('type', 'monthly');
        params.append('month', month);
      } else {
        params.append('type', 'annual');
        params.append('year', year);
      }

      const response = await fetch(`/api/reports/generate?${params.toString()}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = reportType === 'monthly' 
          ? `Laporan_Bulanan_${month}.pdf`
          : `Laporan_Tahunan_${year}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Gagal menghasilkan laporan');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Terjadi kesalahan saat menghasilkan laporan');
    } finally {
      setLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Laporan Ringkas</h1>
        <p className="text-sm text-gray-600 mt-1">Buat laporan bulanan dan tahunan</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Laporan Bulanan</CardTitle>
            <CardDescription>
              Laporan kompilasi dari kegiatan harian dalam satu bulan
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="month">Pilih Bulan</Label>
              <Input
                id="month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </div>
            <Button
              onClick={() => {
                setReportType('monthly');
                handleGenerateReport();
              }}
              disabled={loading}
              className="w-full"
            >
              <FileText className="mr-2 h-4 w-4" />
              {loading ? 'Memproses...' : 'Generate Laporan Bulanan'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Laporan Tahunan</CardTitle>
            <CardDescription>
              Laporan kompilasi dari kegiatan bulanan dalam satu tahun
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="year">Pilih Tahun</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={() => {
                setReportType('annual');
                handleGenerateReport();
              }}
              disabled={loading}
              className="w-full"
            >
              <FileText className="mr-2 h-4 w-4" />
              {loading ? 'Memproses...' : 'Generate Laporan Tahunan'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

