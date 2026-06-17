import prisma from "@/lib/prisma";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });

  return (
    <main className="flex min-h-screen flex-col items-center pt-32 pb-16 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-charcoal mb-2">All Categories</h1>
        <p className="text-gray-500 mb-10">Browse our complete selection of spare parts categories.</p>
        
        {categories.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link 
                key={category.id} 
                href={`/products?category=${category.slug}`} 
                className="group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all cursor-pointer bg-white flex flex-col items-center text-center aspect-square"
              >
                {category.imageUrl ? (
                  <div className="w-full h-2/3 overflow-hidden">
                    <img 
                      src={category.imageUrl} 
                      alt={category.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  </div>
                ) : (
                  <div className="w-full h-2/3 bg-gradient-to-br from-primary/10 to-charcoal/10 flex items-center justify-center">
                    <span className="text-4xl">🛠️</span>
                  </div>
                )}
                <div className="w-full h-1/3 flex items-center justify-center p-4 bg-white border-t border-gray-100">
                  <h3 className="font-bold text-charcoal group-hover:text-primary transition-colors">
                    {category.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-700">No categories found</h3>
            <p className="text-gray-500 mt-2">Check back later for updates.</p>
          </div>
        )}
      </div>
    </main>
  );
}
