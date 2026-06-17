import Link from "next/link";
import prisma from "@/lib/prisma";
import HeroSection from "@/components/HeroSection";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [products, categories, vehicles, whatsappSetting] = await Promise.all([
    prisma.product.findMany({ take: 4, orderBy: { createdAt: 'desc' }, include: { category: true, brand: true, images: true } }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.vehicle.findMany({ orderBy: { make: 'asc' }, include: { models: { orderBy: { name: 'asc' } } } }),
    prisma.settings.findUnique({ where: { key: 'whatsapp_number' } }),
  ]);

  const waNumber = whatsappSetting?.value || '254710896687';
  const waUrl = `https://wa.me/${waNumber}`;

  const availabilityLabel: Record<string, string> = {
    IN_STOCK: 'In Stock', OUT_OF_STOCK: 'Out of Stock', ON_REQUEST: 'On Request',
  };

  return (
    <main className="flex min-h-screen flex-col items-center">
      {/* Hero Section */}
      <HeroSection categories={categories} vehicles={vehicles} />

      {/* Popular Vehicles */}
      {vehicles.length > 0 && (
        <section className="w-full max-w-7xl mx-auto py-16 px-4">
          <h2 className="text-3xl font-bold text-center mb-10 text-charcoal">Popular Vehicles</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {vehicles.slice(0, 4).map((vehicle) => (
              <Link key={vehicle.id} href={`/products?vehicle=${vehicle.make.toLowerCase()}`} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer">
                {vehicle.imageUrl ? (
                  <img src={vehicle.imageUrl} alt={vehicle.make} className="w-32 h-20 object-contain mb-4" />
                ) : (
                  <div className="w-32 h-20 bg-gray-100 rounded-md mb-4 flex items-center justify-center text-gray-400 text-4xl font-bold">
                    {vehicle.make[0]}
                  </div>
                )}
                <h3 className="font-semibold text-lg text-charcoal">{vehicle.make}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Browse Categories */}
      {categories.length > 0 && (
        <section className="w-full bg-white py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-10">
              <h2 className="text-3xl font-bold text-charcoal">Browse Categories</h2>
              <Link href="/categories" className="text-secondary font-medium hover:underline">View All &rarr;</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.slice(0, 5).map((category) => (
                <Link key={category.id} href={`/products?category=${category.slug}`} className="group relative rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer bg-gray-800 aspect-square flex items-end">
                  {category.imageUrl ? (
                    <img src={category.imageUrl} alt={category.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-charcoal group-hover:from-primary transition-colors duration-300"></div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent z-10"></div>
                  <h3 className="relative z-20 text-white font-semibold p-4 text-sm group-hover:scale-105 transition-transform">{category.name}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {products.length > 0 && (
        <section className="w-full max-w-7xl mx-auto py-16 px-4">
          <div className="flex justify-between items-end mb-10">
            <h2 className="text-3xl font-bold text-charcoal">Featured Products</h2>
            <Link href="/products" className="text-secondary font-medium hover:underline">View All &rarr;</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all group flex flex-col">
                <div className="aspect-video bg-gray-100 w-full flex items-center justify-center text-gray-400 overflow-hidden">
                  {product.images[0] ? (
                    <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="opacity-20"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="text-xs text-gray-400 mb-1 font-mono">{product.sku}</div>
                  <h3 className="font-semibold text-base mb-1 text-charcoal line-clamp-2">{product.name}</h3>
                  {product.brand && <p className="text-xs text-primary font-medium mb-3">{product.brand.name}</p>}
                  <div className="mt-auto flex justify-between items-center pt-4 border-t border-gray-100">
                    <span className="text-xs font-medium text-accent">{availabilityLabel[product.availability]}</span>
                    <Link href={`/products/${product.slug}`} className="text-primary font-medium text-sm hover:underline">View Details</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="w-full bg-charcoal text-white py-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-12">Why Choose My Spare Zone</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { title: "Genuine Parts", desc: "We source directly from trusted manufacturers." },
              { title: "Wide Inventory", desc: "Thousands of parts in stock for immediate delivery." },
              { title: "Expert Support", desc: "Our automotive specialists are here to help." },
              { title: "Fast Sourcing", desc: "If we don't have it, we'll find it for you quickly." },
            ].map((item) => (
              <div key={item.title}>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WhatsApp Floating Button */}
      <a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 bg-accent text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform z-50 flex items-center justify-center"
        aria-label="Contact us on WhatsApp"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
      </a>
    </main>
  );
}
