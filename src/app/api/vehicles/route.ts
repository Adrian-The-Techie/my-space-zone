import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      include: { models: true },
      orderBy: { make: 'asc' },
    });
    return NextResponse.json({ success: true, data: vehicles });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch vehicles' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const vehicle = await prisma.vehicle.create({
      data: {
        make: body.make,
        imageUrl: body.imageUrl,
      },
    });
    return NextResponse.json({ success: true, data: vehicle }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create vehicle' }, { status: 500 });
  }
}
