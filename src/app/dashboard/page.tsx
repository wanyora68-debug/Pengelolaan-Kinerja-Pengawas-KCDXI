import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckSquare, Calendar, FileText, School, ClipboardList } from 'lucide-react';

async function getStats(userId: string) {
  try {
    const [tasks, schedules, supervisions, schools, extraTasks] = await Promise.all([
      prisma.task.count({ where: { userId } }),
      prisma.schedule.count({ where: { userId } }),
      prisma.supervision.count({ where: { userId } }),
      prisma.school.count(),
      prisma.extraTask.count({ where: { userId } }),
    ]);

    const pendingTasks = await prisma.task.count({
      where: { userId, done: false },
    });

    return {
      tasks,
      pendingTasks,
      schedules,
      supervisions,
      schools,
      extraTasks,
    };
  } catch (error) {
    console.error('Error fetching stats:', error);
    return {
      tasks: 0,
      pendingTasks: 0,
      schedules: 0,
      supervisions: 0,
      schools: 0,
      extraTasks: 0,
    };
  }
}

export default async function DashboardPage() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      redirect('/login');
    }

    const userId = (session.user as any)?.id;
    if (!userId) {
      redirect('/login');
    }

    const stats = await getStats(userId);

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Selamat datang, {session.user?.name}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tugas Harian</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.tasks}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingTasks} tugas belum selesai
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jadwal Kegiatan</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.schedules}</div>
            <p className="text-xs text-muted-foreground">
              Total jadwal kegiatan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Supervisi</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.supervisions}</div>
            <p className="text-xs text-muted-foreground">
              Total kegiatan supervisi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sekolah Binaan</CardTitle>
            <School className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.schools}</div>
            <p className="text-xs text-muted-foreground">
              Total sekolah binaan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tugas Tambahan</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.extraTasks}</div>
            <p className="text-xs text-muted-foreground">
              Total tugas tambahan
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
  } catch (error) {
    console.error('Error in DashboardPage:', error);
    redirect('/login');
  }
}

