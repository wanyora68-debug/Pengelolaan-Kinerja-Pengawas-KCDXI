'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface ExtraTask {
  id: string;
  name: string;
  date: string;
  place: string;
  organizer: string;
  result: string | null;
  attachments: Array<{ id: string; path: string; mime: string }>;
}

export default function ExtraTasksPage() {
  const [tasks, setTasks] = useState<ExtraTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ExtraTask | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    date: new Date().toISOString().split('T')[0],
    place: '',
    organizer: '',
    result: '',
  });
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/extra-tasks');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching extra tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('date', formData.date);
    formDataToSend.append('place', formData.place);
    formDataToSend.append('organizer', formData.organizer);
    formDataToSend.append('result', formData.result);
    
    files.forEach((file) => {
      formDataToSend.append('files', file);
    });

    try {
      const url = editingTask ? `/api/extra-tasks/${editingTask.id}` : '/api/extra-tasks';
      const method = editingTask ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        body: formDataToSend,
      });

      if (response.ok) {
        fetchTasks();
        setDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving extra task:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus tugas tambahan ini?')) return;

    try {
      const response = await fetch(`/api/extra-tasks/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchTasks();
      }
    } catch (error) {
      console.error('Error deleting extra task:', error);
    }
  };

  const handleEdit = (task: ExtraTask) => {
    setEditingTask(task);
    setFormData({
      name: task.name,
      date: task.date.split('T')[0],
      place: task.place,
      organizer: task.organizer,
      result: task.result || '',
    });
    setFiles([]);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      date: new Date().toISOString().split('T')[0],
      place: '',
      organizer: '',
      result: '',
    });
    setFiles([]);
    setEditingTask(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 2) {
      alert('Maksimal 2 foto');
      return;
    }
    setFiles(selectedFiles);
  };

  if (loading) {
    return <div className="p-4">Memuat...</div>;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Tugas Tambahan</h1>
          <p className="text-sm text-gray-600 mt-1">Kelola tugas tambahan Anda</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Tugas
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingTask ? 'Edit Tugas Tambahan' : 'Tambah Tugas Tambahan Baru'}
              </DialogTitle>
              <DialogDescription>
                {editingTask ? 'Ubah informasi tugas tambahan' : 'Tambahkan tugas tambahan baru'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Kegiatan</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Tanggal Kegiatan</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="place">Tempat Kegiatan</Label>
                  <Input
                    id="place"
                    value={formData.place}
                    onChange={(e) => setFormData({ ...formData, place: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="organizer">Penyelenggara Kegiatan</Label>
                <Input
                  id="organizer"
                  value={formData.organizer}
                  onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="result">Deskripsi atau Hasil Kegiatan</Label>
                <Textarea
                  id="result"
                  value={formData.result}
                  onChange={(e) => setFormData({ ...formData, result: e.target.value })}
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
                  {editingTask ? 'Simpan Perubahan' : 'Tambah Tugas'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Kegiatan</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Tempat</TableHead>
                <TableHead>Penyelenggara</TableHead>
                <TableHead>Foto</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Belum ada tugas tambahan. Tambahkan tugas baru untuk memulai.
                  </TableCell>
                </TableRow>
              ) : (
                tasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.name}</TableCell>
                    <TableCell>
                      {format(new Date(task.date), 'dd MMM yyyy', { locale: id })}
                    </TableCell>
                    <TableCell>{task.place}</TableCell>
                    <TableCell>{task.organizer}</TableCell>
                    <TableCell>
                      {task.attachments.length > 0 && (
                        <span className="text-sm text-gray-600">
                          {task.attachments.length} foto
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(task)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(task.id)}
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

