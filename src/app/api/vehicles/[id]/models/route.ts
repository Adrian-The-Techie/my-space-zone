import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const models = await prisma.vehicleModel.findMany({
      where: { vehicleId: id },
      orderBy: [{ name: 'asc' }, { yearStart: 'asc' }],
    });
    return NextResponse.json({ success: true, data: models });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch models' }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const body = await request.json();
    const model = await prisma.vehicleModel.create({
      data: {
        vehicleId: id,
        name: body.name,
        yearStart: body.yearStart ? parseInt(body.yearStart) : null,
        yearEnd: body.yearEnd ? parseInt(body.yearEnd) : null,
        engine: body.engine || null,
        fuelType: body.fuelType || null,
        transmission: body.transmission || null,
      },
    });
    return NextResponse.json({ success: true, data: model }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create model' }, { status: 500 });
  }
}
