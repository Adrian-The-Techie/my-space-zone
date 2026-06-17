import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PUT(request: Request, context: { params: Promise<{ id: string; modelId: string }> }) {
  const { id, modelId } = await context.params;
  try {
    const body = await request.json();
    const model = await prisma.vehicleModel.update({
      where: { id: modelId, vehicleId: id },
      data: {
        name: body.name,
        yearStart: body.yearStart ? parseInt(body.yearStart) : null,
        yearEnd: body.yearEnd ? parseInt(body.yearEnd) : null,
        engine: body.engine || null,
        fuelType: body.fuelType || null,
        transmission: body.transmission || null,
      },
    });
    return NextResponse.json({ success: true, data: model });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update model' }, { status: 500 });
  }
}

export async function DELETE(_: Request, context: { params: Promise<{ id: string; modelId: string }> }) {
  const { id, modelId } = await context.params;
  try {
    await prisma.vehicleModel.delete({ where: { id: modelId, vehicleId: id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to delete model' }, { status: 500 });
  }
}
