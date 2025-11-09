import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import React from 'react';
import ReactPDF from '@react-pdf/renderer';
import { MonthlyReport, AnnualReport } from '@/lib/pdf-reports';

// @ts-ignore - ReactPDF types issue
const renderPDF = ReactPDF.renderToBuffer;

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    if (type === 'monthly' && month) {
      const startDate = new Date(month + '-01');
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 1);

      const [tasks, schedules, supervisions, extraTasks] = await Promise.all([
        prisma.task.findMany({
          where: {
            userId,
            date: { gte: startDate, lt: endDate },
          },
        }),
        prisma.schedule.findMany({
          where: {
            userId,
            start: { gte: startDate, lt: endDate },
          },
        }),
        prisma.supervision.findMany({
          where: {
            userId,
            date: { gte: startDate, lt: endDate },
          },
          include: { school: true },
        }),
        prisma.extraTask.findMany({
          where: {
            userId,
            date: { gte: startDate, lt: endDate },
          },
        }),
      ]);

      const data = { tasks, schedules, supervisions, extraTasks };
      // @ts-ignore - ReactPDF types issue
      const pdfBuffer = await renderPDF(React.createElement(MonthlyReport, { data, month }));

      return new NextResponse(pdfBuffer as any, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="Laporan_Bulanan_${month}.pdf"`,
        },
      });
    } else if (type === 'annual' && year) {
      const startDate = new Date(`${year}-01-01`);
      const endDate = new Date(`${year}-12-31T23:59:59`);

      const [tasks, schedules, supervisions, extraTasks] = await Promise.all([
        prisma.task.findMany({
          where: {
            userId,
            date: { gte: startDate, lte: endDate },
          },
        }),
        prisma.schedule.findMany({
          where: {
            userId,
            start: { gte: startDate, lte: endDate },
          },
        }),
        prisma.supervision.findMany({
          where: {
            userId,
            date: { gte: startDate, lte: endDate },
          },
        }),
        prisma.extraTask.findMany({
          where: {
            userId,
            date: { gte: startDate, lte: endDate },
          },
        }),
      ]);

      // Group by month
      const monthlyData = [];
      for (let m = 1; m <= 12; m++) {
        const monthStart = new Date(`${year}-${String(m).padStart(2, '0')}-01`);
        const monthEnd = new Date(monthStart);
        monthEnd.setMonth(monthEnd.getMonth() + 1);

        const monthTasks = tasks.filter(
          (t: any) => t.date >= monthStart && t.date < monthEnd
        ).length;
        const monthSchedules = schedules.filter(
          (s: any) => s.start >= monthStart && s.start < monthEnd
        ).length;
        const monthSupervisions = supervisions.filter(
          (s: any) => s.date >= monthStart && s.date < monthEnd
        ).length;
        const monthExtraTasks = extraTasks.filter(
          (e: any) => e.date >= monthStart && e.date < monthEnd
        ).length;

        monthlyData.push({
          month: `${year}-${String(m).padStart(2, '0')}`,
          tasks: monthTasks,
          schedules: monthSchedules,
          supervisions: monthSupervisions,
          extraTasks: monthExtraTasks,
        });
      }

      const data = {
        totalTasks: tasks.length,
        totalSchedules: schedules.length,
        totalSupervisions: supervisions.length,
        totalExtraTasks: extraTasks.length,
        monthlyData,
      };

      // @ts-ignore - ReactPDF types issue
      const pdfBuffer = await renderPDF(React.createElement(AnnualReport, { data, year }));

      return new NextResponse(pdfBuffer as any, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="Laporan_Tahunan_${year}.pdf"`,
        },
      });
    }

    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  } catch (error) {
    console.error('Error generating report:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

