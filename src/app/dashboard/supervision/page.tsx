'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2, Printer, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface Supervision {
  id: string;
  type: 'AKADEMIK' | 'MANAJERIAL';
  date: string;
  notes: string | null;
  school: { id: string; name: string };
  attachments: Array<{ id: string; path: string; mime: string }>;
}

interface School {
  id: string;
  name: string;
}

const typeLabels = {
  AKADEMIK: 'Akademik',
  MANAJERIAL: 'Manajerial',
};

export default function SupervisionPage() {
  const [supervisions, setSupervisions] = useState<Supervision[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSupervision, setEditingSupervision] = useState<Supervision | null>(null);
  const [selectedSchool, setSelectedSchool] = useState<string>('');
  const [formData, setFormData] = useState({
    type: 'AKADEMIK' as 'AKADEMIK' | 'MANAJERIAL',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    schoolId: '',
  });
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    fetchSupervisions();
    fetchSchools();
  }, []);

  const fetchSupervisions = async () => {
    try {
      const response = await fetch('/api/supervisions');
      const data = await response.json();
      setSupervisions(data);
    } catch (error) {
      console.error('Error fetching supervisions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchools = async () => {
    try {
      const response = await fetch('/api/schools');
      const data = await response.json();
      setSchools(data);
    } catch (error) {
      console.error('Error fetching schools:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    formDataToSend.append('type', formData.type);
    formDataToSend.append('date', formData.date);
    formDataToSend.append('notes', formData.notes);
    formDataToSend.append('schoolId', formData.schoolId);
    
    files.forEach((file) => {
      formDataToSend.append('files', file);
    });

    try {
      const url = editingSupervision ? `/api/supervisions/${editingSupervision.id}` : '/api/supervisions';
      const method = editingSupervision ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        body: formDataToSend,
      });

      if (response.ok) {
        fetchSupervisions();
        setDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving supervision:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus supervisi ini?')) return;

    try {
      const response = await fetch(`/api/supervisions/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchSupervisions();
      }
    } catch (error) {
      console.error('Error deleting supervision:', error);
    }
  };

  const handleEdit = (supervision: Supervision) => {
    setEditingSupervision(supervision);
    setFormData({
      type: supervision.type,
      date: supervision.date.split('T')[0],
      notes: supervision.notes || '',
      schoolId: supervision.school.id,
    });
    setFiles([]);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      type: 'AKADEMIK',
      date: new Date().toISOString().split('T')[0],
      notes: '',
      schoolId: '',
    });
    setFiles([]);
    setEditingSupervision(null);
  };

  const handlePrint = (supervision: Supervision) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Laporan Supervisi - ${supervision.school.name}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #333; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <h1>Laporan Supervisi</h1>
            <table>
              <tr><th>Nama Sekolah</th><td>${supervision.school.name}</td></tr>
              <tr><th>Jenis Supervisi</th><td>${typeLabels[supervision.type]}</td></tr>
              <tr><th>Tanggal</th><td>${format(new Date(supervision.date), 'dd MMMM yyyy', { locale: id })}</td></tr>
              <tr><th>Catatan</th><td>${supervision.notes || '-'}</td></tr>
            </table>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 2) {
      alert('Maksimal 2 foto');
      return;
    }
    setFiles(selectedFiles);
  };

  const filteredSupervisions = selectedSchool
    ? supervisions.filter((s) => s.school.id === selectedSchool)
    : supervisions;

  if (loading) {
    return <div className="p-4">Memuat...</div>;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Kegiatan Supervisi</h1>
          <p className="text-sm text-gray-600 mt-1">Catat hasil supervisi akademik dan manajerial</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Supervisi
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingSupervision ? 'Edit Supervisi' : 'Tambah Supervisi Baru'}
              </DialogTitle>
              <DialogDescription>
                {editingSupervision ? 'Ubah informasi supervisi' : 'Catat hasil supervisi'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="schoolId">Sekolah</Label>
                <Select
                  value={formData.schoolId}
                  onValueChange={(value) => setFormData({ ...formData, schoolId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih sekolah" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools.map((school) => (
                      <SelectItem key={school.id} value={school.id}>
                        {school.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Jenis Supervisi</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: 'AKADEMIK' | 'MANAJERIAL') =>
                      setFormData({ ...formData, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AKADEMIK">Akademik</SelectItem>
                      <SelectItem value="MANAJERIAL">Manajerial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Tanggal</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Catatan</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="files">Upload Foto (Maksimal 2)</Label>
                <Input
                  id="files"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                />
                {files.length > 0 && (
                  <p className="text-sm text-gray-600">
                    {files.length} file dipilih
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                >
                  Batal
                </Button>
                <Button type="submit">
                  {editingSupervision ? 'Simpan Perubahan' : 'Tambah Supervisi'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-4">
        <Label htmlFor="filterSchool">Filter per Sekolah</Label>
        <Select value={selectedSchool} onValueChange={setSelectedSchool}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Semua sekolah" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Semua sekolah</SelectItem>
            {schools.map((school) => (
              <SelectItem key={school.id} value={school.id}>
                {school.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sekolah</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Catatan</TableHead>
                <TableHead>Foto</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSupervisions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Belum ada supervisi. Tambahkan supervisi baru untuk memulai.
                  </TableCell>
                </TableRow>
              ) : (
                filteredSupervisions.map((supervision) => (
                  <TableRow key={supervision.id}>
                    <TableCell className="font-medium">{supervision.school.name}</TableCell>
                    <TableCell>{typeLabels[supervision.type]}</TableCell>
                    <TableCell>
                      {format(new Date(supervision.date), 'dd MMM yyyy', { locale: id })}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {supervision.notes || '-'}
                    </TableCell>
                    <TableCell>
                      {supervision.attachments.length > 0 && (
                        <span className="text-sm text-gray-600">
                          {supervision.attachments.length} foto
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePrint(supervision)}
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(supervision)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(supervision.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

