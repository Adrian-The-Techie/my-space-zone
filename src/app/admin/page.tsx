"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, MessageSquare, Tag, Car } from "lucide-react";
import Link from "next/link";

type Stats = {
  totalProducts: number;
  totalInquiries: number;
  newInquiries: number;
  totalCategories: number;
  totalVehicles: number;
};

type RecentInquiry = {
  id: string;
  customerName: string;
  phone: string;
  product: { name: string; sku: string } | null;
  status: string;
  createdAt: string;
};

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-800",
  CONTACTED: "bg-yellow-100 text-yellow-800",
  CONVERTED: "bg-green-100 text-green-800",
  CLOSED: "bg-gray-200 text-gray-600",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentInquiries, setRecentInquiries] = useState<RecentInquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, inquiriesRes, categoriesRes, vehiclesRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/inquiries"),
          fetch("/api/categories"),
          fetch("/api/vehicles"),
        ]);
        const [products, inquiries, categories, vehicles] = await Promise.all([
          productsRes.json(),
          inquiriesRes.json(),
          categoriesRes.json(),
          vehiclesRes.json(),
        ]);

        setStats({
          totalProducts: products.success ? products.data.length : 0,
          totalInquiries: inquiries.success ? inquiries.data.length : 0,
          newInquiries: inquiries.success ? inquiries.data.filter((i: any) => i.status === "NEW").length : 0,
          totalCategories: categories.success ? categories.data.length : 0,
          totalVehicles: vehicles.success ? vehicles.data.length : 0,
        });

        if (inquiries.success) {
          setRecentInquiries(inquiries.data.slice(0, 5));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = stats
    ? [
        { label: "Total Products", value: stats.totalProducts.toString(), icon: Package, color: "bg-blue-500", href: "/admin/products" },
        { label: "Total Inquiries", value: stats.totalInquiries.toString(), sub: `${stats.newInquiries} new`, icon: MessageSquare, color: "bg-green-500", href: "/admin/inquiries" },
        { label: "Categories", value: stats.totalCategories.toString(), icon: Tag, color: "bg-purple-500", href: "/admin/categories" },
        { label: "Vehicle Makes", value: stats.totalVehicles.toString(), icon: Car, color: "bg-orange-500", href: "/admin/vehicles" },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
        <div className="text-sm text-gray-500">Live data</div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-pulse h-24" />
            ))
          : statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <Link key={stat.label} href={stat.href} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center text-white shrink-0`}>
                    <Icon size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                    {stat.sub && <span className="text-xs text-green-600 font-semibold">{stat.sub}</span>}
                  </div>
                </Link>
              );
            })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Recent Inquiries */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h3 className="font-semibold text-gray-800">Recent Inquiries</h3>
            <Link href="/admin/inquiries" className="text-sm text-primary hover:text-primary-dark font-medium">View All</Link>
          </div>
          <div>
            {loading ? (
              <div className="flex items-center justify-center h-40 text-gray-400">Loading…</div>
            ) : recentInquiries.length === 0 ? (
              <div className="flex items-center justify-center h-40 text-gray-400">No inquiries yet.</div>
            ) : (
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Product</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentInquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-medium text-gray-900">{inq.customerName}</div>
                        <div className="text-xs text-gray-500">{inq.phone}</div>
                      </td>
                      <td className="px-5 py-4 text-gray-700">
                        {inq.product ? (
                          <div>
                            <div className="font-medium text-gray-800 truncate max-w-[180px]">{inq.product.name}</div>
                            <div className="text-xs text-gray-400">{inq.product.sku}</div>
                          </div>
                        ) : <span className="italic text-gray-400">General</span>}
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-500">
                        {new Date(inq.createdAt).toLocaleDateString("en-KE", { dateStyle: "medium" })}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[inq.status] || "bg-gray-100 text-gray-700"}`}>
                          {inq.status.charAt(0) + inq.status.slice(1).toLowerCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => router.push("/admin/products")}
              className="w-full bg-primary hover:bg-primary-dark text-white font-medium py-2.5 rounded-lg transition-colors flex justify-center items-center gap-2"
            >
              <Package size={18} /> Add New Product
            </button>
            <button
              onClick={() => router.push("/admin/inquiries")}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2.5 rounded-lg transition-colors flex justify-center items-center gap-2"
            >
              <MessageSquare size={18} />
              {stats && stats.newInquiries > 0
                ? `View ${stats.newInquiries} New Inquiries`
                : "View Inquiries"}
            </button>
            <button
              onClick={() => router.push("/admin/categories")}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2.5 rounded-lg transition-colors flex justify-center items-center gap-2"
            >
              <Tag size={18} /> Manage Categories
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
