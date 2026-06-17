import Link from "next/link";
import { Filter, Search } from "lucide-react";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; make?: string; model?: string; year?: string }>;
}) {
  const params = await searchParams;
  const query = params.q || '';
  const categoryFilter = params.category || '';
  const makeFilter = params.make || '';
  const modelFilter = params.model || '';
  const yearFilter = params.year ? parseInt(params.year) : null;

  const [products, categories, vehicles] = await Promise.all([
    prisma.product.findMany({
      where: {
        ...(query ? { name: { contains: query, mode: 'insensitive' } } : {}),
        ...(categoryFilter ? { category: { slug: categoryFilter } } : {}),
        ...(makeFilter || modelFilter || yearFilter ? {
          compatibilities: {
            some: {
              vehicleModel: {
                ...(modelFilter ? { name: { equals: modelFilter, mode: 'insensitive' } } : {}),
                ...(makeFilter ? { vehicle: { make: { equals: makeFilter, mode: 'insensitive' } } } : {}),
                ...(yearFilter ? {
                  AND: [
                    { OR: [{ yearStart: { lte: yearFilter } }, { yearStart: null }] },
                    { OR: [{ yearEnd: { gte: yearFilter } }, { yearEnd: null }] },
                  ]
                } : {})
              }
            }
          }
        } : {})
      },
      include: { category: true, brand: true, images: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.vehicle.findMany({ orderBy: { make: 'asc' }, include: { models: { orderBy: { name: 'asc' } } } }),
  ]);

  const availabilityLabel: Record<string, { label: string; color: string }> = {
    IN_STOCK: { label: 'In Stock', color: 'text-accent' },
    OUT_OF_STOCK: { label: 'Out of Stock', color: 'text-red-500' },
    ON_REQUEST: { label: 'On Request', color: 'text-yellow-600' },
  };

  // Generate years from current down to 1980
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1980 + 1 }, (_, i) => currentYear - i);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Page Header */}
      <div className="bg-charcoal text-white pt-32 pb-12 px-4 text-center">
        <h1 className="text-3xl font-bold mb-4">All Spare Parts</h1>
        <p className="text-gray-300 max-w-2xl mx-auto">
          Browse our catalog of genuine and aftermarket spare parts for your vehicle.
        </p>
      </div>

      <div className="flex-1 max-w-7xl w-full mx-auto p-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 space-y-6">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4 font-semibold text-lg text-charcoal border-b pb-2">
              <Filter size={20} /> Filters
            </div>

            <form method="GET" action="/products">
              {/* Maintain category filter implicitly if present */}
              {categoryFilter && <input type="hidden" name="category" value={categoryFilter} />}

              {/* Product Search */}
              <div className="mb-5">
                <label className="text-sm font-medium text-gray-700 block mb-2">Part Name / Search</label>
                <input
                  type="text"
                  name="q"
                  list="side-categories"
                  defaultValue={query}
                  placeholder="e.g. Air Filter"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <datalist id="side-categories">
                  {categories.map(c => <option key={c.id} value={c.name} />)}
                </datalist>
              </div>

              {/* Make Filter */}
              <div className="mb-5">
                <label className="text-sm font-medium text-gray-700 block mb-2">Brand (Make)</label>
                <select
                  name="make"
                  defaultValue={makeFilter.toLowerCase()}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary appearance-none"
                >
                  <option value="">All Brands</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.make.toLowerCase()}>
                      {v.make}
                    </option>
                  ))}
                </select>
              </div>

              {/* Model Filter */}
              <div className="mb-5">
                <label className="text-sm font-medium text-gray-700 block mb-2">Model</label>
                <select
                  id="model-select"
                  name="model"
                  defaultValue={modelFilter.toLowerCase()}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary appearance-none"
                >
                  <option value="">All Models</option>
                  {/* Since this is SSR, we output all models, but grouping them by make is nicer */}
                  {vehicles.map((v) => (
                    <optgroup key={v.id} label={v.make}>
                      {v.models.map((m) => (
                        <option key={m.id} value={m.name.toLowerCase()}>
                          {m.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <p className="text-[10px] text-gray-400 mt-1">Select Brand first for best results</p>
              </div>

              {/* Year Filter */}
              <div className="mb-5">
                <label className="text-sm font-medium text-gray-700 block mb-2">Year</label>
                <select
                  name="year"
                  defaultValue={yearFilter?.toString() || ""}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary appearance-none"
                >
                  <option value="">All Years</option>
                  {years.map((y) => (
                    <option key={y} value={y.toString()}>{y}</option>
                  ))}
                </select>
              </div>

              <button type="submit" className="w-full bg-primary text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors mb-2">
                Apply Filters
              </button>
              <a href="/products" className="block w-full text-center bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                Clear All
              </a>
            </form>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {products.length} {products.length === 1 ? 'product' : 'products'} found
              {(query || makeFilter || modelFilter || yearFilter) && <span> for your search criteria</span>}
            </p>
          </div>

          {products.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-24 text-center text-gray-400">
              <Search size={48} className="mb-4 opacity-30" />
              <p className="text-lg font-medium">No products found</p>
              <p className="text-sm mt-2">Try adjusting your filters or search term.</p>
              <a href="/products" className="mt-6 px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium">Clear Filters</a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => {
                const avail = availabilityLabel[product.availability] || availabilityLabel.ON_REQUEST;
                return (
                  <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all group flex flex-col">
                    <div className="aspect-square bg-gray-100 relative w-full flex items-center justify-center text-gray-400 overflow-hidden">
                      {product.images[0] ? (
                        <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="opacity-30"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
                        </div>
                      )}
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-1 text-xs font-semibold rounded text-charcoal shadow-sm">
                        {product.condition}
                      </div>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <div className="text-xs text-gray-400 mb-1 font-mono">{product.sku}</div>
                      <h3 className="font-semibold text-lg mb-1 text-charcoal line-clamp-2">{product.name}</h3>
                      {product.brand && <p className="text-xs text-primary font-medium mb-2">{product.brand.name}</p>}
                      {product.category && (
                        <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded uppercase font-medium mb-4 self-start">
                          {product.category.name}
                        </span>
                      )}
                      <div className="flex justify-between items-center pt-4 border-t border-gray-100 mt-auto">
                        <div>
                          <span className={`text-xs font-semibold flex items-center gap-1 ${avail.color}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current inline-block"></span>
                            {avail.label}
                          </span>
                          {product.price && (
                            <span className="font-bold text-lg text-charcoal mt-1 block">Ksh {product.price.toLocaleString()}</span>
                          )}
                        </div>
                        <Link href={`/products/${product.slug}`} className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
