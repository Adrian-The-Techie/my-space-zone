"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail } from "lucide-react";
import { useEffect, useState } from "react";

type Category = { id: string; name: string; slug: string };

export default function Footer() {
  const pathname = usePathname();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    // Only fetch if we're not on an admin route
    if (!pathname.startsWith("/admin")) {
      fetch("/api/categories")
        .then((r) => r.json())
        .then((data) => {
          if (data.success) {
            // Limit to first 5 categories
            setCategories(data.data.slice(0, 5));
          }
        })
        .catch(() => {});
    }
  }, [pathname]);

  // Don't show this footer on admin routes
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-charcoal text-gray-300 pt-16 pb-8 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">

          {/* Brand & About */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center">
              <div className="bg-white rounded-md p-1 md:p-2 inline-block">
                <img src="/logo.png" alt="MySpareZone Logo" className="h-12 md:h-16 w-auto object-contain" />
              </div>
            </Link>
            <p className="text-sm text-gray-400 mt-4 leading-relaxed">
              Kenya&apos;s premier destination for genuine and high-quality aftermarket automotive spare parts. We keep your vehicle running smoothly.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-lg">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/products" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/categories" className="hover:text-primary transition-colors">Categories</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Live Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-lg">Categories</h3>
            <ul className="space-y-2 text-sm">
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/products?category=${cat.slug}`}
                      className="hover:text-primary transition-colors"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))
              ) : (
                // Skeleton placeholders while loading
                Array.from({ length: 5 }).map((_, i) => (
                  <li key={i} className="h-4 bg-gray-700 rounded animate-pulse w-24" />
                ))
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-lg">Contact Info</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-primary shrink-0 mt-0.5" />
                <span>Nairobi, Kenya<br />Nationwide Delivery</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-primary shrink-0" />
                <span>+254 706 563611 / +254 705 397399</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-primary shrink-0" />
                <span>info@mysparezone.co.ke</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-800 text-sm text-gray-500 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} My Spare Zone. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
