'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';

export default function AdminSettingsPage() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    // Check if user is admin
    const userRole = (session?.user as any)?.role;
    if (userRole !== 'ADMIN') {
      router.push('/dashboard');
      return;
    }
  }, [session, router]);

  return (
    <div className="p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Pengaturan Aplikasi</h1>
        <p className="text-sm text-gray-600 mt-1">Kelola pengaturan aplikasi</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Informasi Aplikasi</CardTitle>
            <CardDescription>
              Informasi tentang aplikasi manajemen tugas pengawas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm">
                <span className="font-medium">Nama Aplikasi:</span> Manajemen Tugas Pengawas
              </p>
              <p className="text-sm">
                <span className="font-medium">Versi:</span> 1.0.0
              </p>
              <p className="text-sm">
                <span className="font-medium">Designed by:</span> @w.yogaswara_kcdXi
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistik Sistem</CardTitle>
            <CardDescription>
              Ringkasan data dalam sistem
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                Fitur pengaturan tambahan dapat ditambahkan di sini
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

