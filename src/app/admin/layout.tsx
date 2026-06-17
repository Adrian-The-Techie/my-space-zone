import Link from "next/link";
import { LayoutDashboard, Package, Tags, Car, Settings, MessageSquare, Image as ImageIcon, LogOut } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  
  if (!session) {
    redirect("/login");
  }

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Categories", href: "/admin/categories", icon: Tags },
    { label: "Vehicles", href: "/admin/vehicles", icon: Car },
    { label: "Inquiries", href: "/admin/inquiries", icon: MessageSquare },
    { label: "Media Library", href: "/admin/media", icon: ImageIcon },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-charcoal text-gray-300 flex-shrink-0 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-700 bg-black/20">
          <span className="text-xl font-bold text-white tracking-tight">MSZ Admin</span>
        </div>
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-800 hover:text-white transition-colors"
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-gray-700 space-y-4">
          <div className="flex items-center gap-3 px-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold">
              {session.user?.email?.[0].toUpperCase() || 'A'}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-white truncate">{session.user?.email}</div>
              <div className="text-xs text-gray-500">Admin User</div>
            </div>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white transition-colors">
            <LogOut size={16} />
            <span className="text-sm">Sign Out</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex justify-between items-center px-6 sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-gray-800">My Spare Zone Management</h2>
          <Link href="/" target="_blank" className="text-sm text-primary hover:underline">View Live Site</Link>
        </header>
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
