import Link from "next/link";
import { ChevronRight, ShieldCheck, Truck } from "lucide-react";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export default async function ProductDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [product, whatsappSetting] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        brand: true,
        images: true,
        compatibilities: { include: { vehicleModel: { include: { vehicle: true } } } },
      },
    }),
    prisma.settings.findUnique({ where: { key: 'whatsapp_number' } }),
  ]);

  const whatsappNumber = whatsappSetting?.value || '254706563611';

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-charcoal mb-4">Product Not Found</h1>
          <Link href="/products" className="text-primary hover:underline">← Back to Products</Link>
        </div>
      </div>
    );
  }

  const whatsappMessage = `Hello My Spare Zone,\n\nI am interested in:\nProduct: ${product.name}\nSKU: ${product.sku}\n\nPlease share availability and pricing.`;

  const availabilityLabel: Record<string, { label: string; color: string; dot: string }> = {
    IN_STOCK: { label: 'In Stock', color: 'text-accent', dot: 'bg-accent' },
    OUT_OF_STOCK: { label: 'Out of Stock', color: 'text-red-500', dot: 'bg-red-500' },
    ON_REQUEST: { label: 'On Request', color: 'text-yellow-600', dot: 'bg-yellow-400' },
  };
  const avail = availabilityLabel[product.availability] || availabilityLabel.ON_REQUEST;

  return (
    <div className="min-h-screen bg-background pt-28 pb-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex text-sm text-gray-500 mb-8">
          <ol className="inline-flex items-center space-x-1">
            <li><Link href="/" className="hover:text-primary">Home</Link></li>
            <li><ChevronRight size={16} /></li>
            <li><Link href="/products" className="hover:text-primary">Products</Link></li>
            {product.category && <>
              <li><ChevronRight size={16} /></li>
              <li><span className="text-gray-700 font-medium">{product.category.name}</span></li>
            </>}
          </ol>
        </nav>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            {/* Image Gallery */}
            <div className="lg:w-1/2 p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-gray-100 bg-gray-50/50">
              <div className="aspect-square bg-white rounded-xl border border-gray-200 mb-4 flex items-center justify-center overflow-hidden relative">
                <div className="absolute top-4 left-4 bg-primary text-white text-xs font-bold px-3 py-1 rounded shadow">
                  {product.condition}
                </div>
                {product.images[0] ? (
                  <img src={product.images[0].url} alt={product.name} className="w-full h-full object-contain p-4" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="opacity-20"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
                )}
              </div>
              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {product.images.map((img) => (
                    <div key={img.id} className="aspect-square bg-white rounded-lg border border-gray-200 overflow-hidden">
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="lg:w-1/2 p-6 md:p-10 flex flex-col">
              {product.brand && <div className="mb-2 text-sm font-semibold text-primary uppercase tracking-wider">{product.brand.name}</div>}
              <h1 className="text-3xl font-bold text-charcoal mb-3">{product.name}</h1>

              <div className="flex items-center gap-4 mb-6 text-sm text-gray-600 border-b border-gray-100 pb-5">
                <div>SKU: <span className="font-mono font-medium text-charcoal">{product.sku}</span></div>
                <div className="w-1 h-1 rounded-full bg-gray-300"></div>
                <div className={`flex items-center gap-1.5 font-medium ${avail.color}`}>
                  <div className={`w-2 h-2 rounded-full ${avail.dot}`}></div>
                  {avail.label}
                </div>
              </div>

              {product.price && (
                <div className="mb-8">
                  <div className="text-3xl font-bold text-primary-dark">Ksh {product.price.toLocaleString()}</div>
                  <div className="text-sm text-gray-500 mt-1">Price may vary based on availability</div>
                </div>
              )}

              {/* WhatsApp CTA */}
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-accent hover:bg-green-600 text-white py-4 px-6 rounded-xl font-bold text-center transition-all flex items-center justify-center gap-3 shadow-lg shadow-accent/30 hover:shadow-accent/50 hover:-translate-y-0.5 mb-8"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                Request Price via WhatsApp
              </a>

              {/* Value Props */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-lg">
                  <ShieldCheck className="text-primary mt-0.5 shrink-0" size={20} />
                  <div>
                    <h4 className="font-semibold text-sm text-charcoal">Genuine Part</h4>
                    <p className="text-xs text-gray-500 mt-1">Verified authenticity</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-lg">
                  <Truck className="text-primary mt-0.5 shrink-0" size={20} />
                  <div>
                    <h4 className="font-semibold text-sm text-charcoal">Nationwide Delivery</h4>
                    <p className="text-xs text-gray-500 mt-1">Ships within 24hrs</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              {product.description && (
                <div>
                  <h3 className="font-semibold text-charcoal mb-3 border-b pb-2">Description</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Compatibility */}
              {product.compatibilities.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold text-charcoal mb-3 border-b pb-2">Compatible Vehicles</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.compatibilities.map((c) => (
                      <span key={c.id} className="bg-gray-100 border border-gray-200 text-gray-700 px-3 py-1.5 rounded-full text-xs font-medium">
                        {c.vehicleModel.vehicle.make} {c.vehicleModel.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
