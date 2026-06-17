import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    
    const products = await prisma.product.findMany({
      where: {
        ...(query ? { name: { contains: query, mode: 'insensitive' } } : {})
      },
      include: {
        category: true,
        brand: true,
        images: true,
        compatibilities: true,
      }
    });

    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug: body.slug || body.name.toLowerCase().replace(/[\s/]+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now(),
        sku: body.sku,
        description: body.description,
        price: body.price,
        condition: body.condition || 'NEW',
        categoryId: body.categoryId,
        brandId: body.brandId,
        availability: body.availability || 'ON_REQUEST',
        ...(Array.isArray(body.images) && body.images.length > 0
          ? {
              images: {
                create: body.images.map((url: string, index: number) => ({ url, isPrimary: index === 0 })),
              },
            }
          : {}),
        ...(Array.isArray(body.compatibleModelIds) && body.compatibleModelIds.length > 0
          ? {
              compatibilities: {
                create: body.compatibleModelIds.map((vehicleModelId: string) => ({ vehicleModelId })),
              },
            }
          : {}),
      },
    });

    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ success: false, error: 'Failed to create product' }, { status: 500 });
  }
}
