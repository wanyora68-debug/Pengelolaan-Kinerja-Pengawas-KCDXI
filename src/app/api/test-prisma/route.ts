import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Test import Prisma
    const { prisma } = await import('@/lib/prisma');
    
    // Test database connection
    const userCount = await prisma.user.count();
    
    return NextResponse.json({ 
      success: true,
      message: 'Prisma client is working',
      userCount,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Prisma test error:', error);
    return NextResponse.json({ 
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      name: error.name
    }, { status: 500 });
  }
}

