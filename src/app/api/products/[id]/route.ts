import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to delete product' }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const body = await request.json();
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        sku: body.sku,
        description: body.description,
        price: body.price,
        condition: body.condition,
        availability: body.availability,
        categoryId: body.categoryId,
        brandId: body.brandId,
          ...(Array.isArray(body.images) && body.images.length > 0
            ? {
                images: {
                  deleteMany: {},
                  create: body.images.map((url: string, index: number) => ({ url, isPrimary: index === 0 })),
                },
              }
            : {}),
          ...(Array.isArray(body.compatibleModelIds)
            ? {
                compatibilities: {
                  deleteMany: {},
                  create: body.compatibleModelIds.map((vehicleModelId: string) => ({ vehicleModelId })),
                },
              }
            : {}),
        },
    });
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update product' }, { status: 500 });
  }
}

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true, brand: true, images: true, compatibilities: { include: { vehicleModel: { include: { vehicle: true } } } } },
    });
    if (!product) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch product' }, { status: 500 });
  }
}
