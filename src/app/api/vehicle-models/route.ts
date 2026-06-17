import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Get all vehicle models (flat list) for use in product compatibility selectors
export async function GET() {
  try {
    const models = await prisma.vehicleModel.findMany({
      include: { vehicle: { select: { make: true } } },
      orderBy: [{ vehicle: { make: 'asc' } }, { name: 'asc' }],
    });
    return NextResponse.json({ success: true, data: models });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch vehicle models' }, { status: 500 });
  }
}
