"use client";

import { useState, useEffect } from "react";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Plus, Edit2, Trash2, X } from "lucide-react";

const theme = createTheme({
  palette: { primary: { main: "#0033A0" } },
  typography: { fontFamily: "var(--font-poppins)" },
});

export default function AdminBrandsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ pageSize: 10, page: 0 });

  // Add modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandLogoFile, setNewBrandLogoFile] = useState<File | null>(null);
  const [brandSaving, setBrandSaving] = useState(false);

  // Edit modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editBrand, setEditBrand] = useState<any>(null);
  const [editLogoFile, setEditLogoFile] = useState<File | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/brands");
      const data = await res.json();
      if (data.success) {
        setRows(data.data.map((b: any) => ({
          id: b.id,
          name: b.name,
          slug: b.slug,
          logoUrl: b.logoUrl || "",
          productCount: b._count?.products || 0,
          date: new Date(b.createdAt).toISOString().split("T")[0],
        })));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBrands(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this brand? Products linked to it will lose their brand.")) return;
    const res = await fetch(`/api/brands/${id}`, { method: "DELETE" });
    if (res.ok) setRows(prev => prev.filter(r => r.id !== id));
    else alert("Failed to delete brand.");
  };

  const openEdit = (row: any) => {
    setEditBrand({ ...row });
    setEditLogoFile(null);
    setIsEditOpen(true);
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    setBrandSaving(true);
    try {
      let logoUrl = null;
      if (newBrandLogoFile) {
        const fd = new FormData();
        fd.append("file", newBrandLogoFile);
        fd.append("folder", "brands");
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        const d = await r.json();
        if (d.url) logoUrl = d.url;
      }
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newBrandName, logoUrl }),
      });
      if (res.ok) { setIsAddOpen(false); setNewBrandName(""); setNewBrandLogoFile(null); fetchBrands(); }
      else alert("Failed to create brand.");
    } catch (err) { console.error(err); }
    finally { setBrandSaving(false); }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBrand) return;
    setEditSaving(true);
    try {
      let logoUrl = editBrand.logoUrl;
      if (editLogoFile) {
        const fd = new FormData();
        fd.append("file", editLogoFile);
        fd.append("folder", "brands");
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        const d = await r.json();
        if (d.url) logoUrl = d.url;
      }
      const res = await fetch(`/api/brands/${editBrand.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editBrand.name, logoUrl }),
      });
      if (res.ok) { setIsEditOpen(false); fetchBrands(); }
      else alert("Failed to update brand.");
    } catch (err) { console.error(err); }
    finally { setEditSaving(false); }
  };

  const columns: GridColDef[] = [
    {
      field: "logoUrl", headerName: "Logo", width: 70, sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center overflow-hidden my-1">
          {params.value
            ? <img src={params.value} alt="" className="w-full h-full object-contain" />
            : <span className="text-[8px] text-gray-400">LOGO</span>}
        </div>
      ),
    },
    { field: "name", headerName: "Brand Name", flex: 1, minWidth: 200 },
    { field: "slug", headerName: "Slug", width: 200 },
    { field: "productCount", headerName: "Products", type: "number", width: 130 },
    { field: "date", headerName: "Created Date", width: 150 },
    {
      field: "actions", headerName: "Actions", width: 120, sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <div className="flex items-center gap-2 h-full">
          <button className="text-blue-600 hover:bg-blue-50 p-1.5 rounded transition-colors" title="Edit" onClick={() => openEdit(params.row)}>
            <Edit2 size={16} />
          </button>
          <button className="text-red-600 hover:bg-red-50 p-1.5 rounded transition-colors" title="Delete" onClick={() => handleDelete(params.row.id)}>
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <div className="space-y-6 relative">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Brands</h1>
            <p className="text-sm text-gray-500 mt-1">Manage product brands</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium" onClick={() => setIsAddOpen(true)}>
            <Plus size={16} /> Add Brand
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden" style={{ height: 500, width: "100%" }}>
          <DataGrid
            rows={rows} columns={columns} loading={loading}
            paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[10, 25, 50]} checkboxSelection disableRowSelectionOnClick
            sx={{
              border: "none",
              "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" },
              "& .MuiDataGrid-row:hover": { backgroundColor: "#f3f4f6" },
            }}
          />
        </div>

        {/* ── ADD BRAND MODAL ── */}
        {isAddOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold">Add New Brand</h2>
                <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveAdd} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Brand Name <span className="text-red-500">*</span></label>
                  <input type="text" required autoFocus value={newBrandName} onChange={e => setNewBrandName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" placeholder="e.g. Denso" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Logo</label>
                  <input type="file" accept="image/*" onChange={e => setNewBrandLogoFile(e.target.files?.[0] || null)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                  <button type="submit" disabled={brandSaving} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium disabled:opacity-60">
                    {brandSaving ? "Saving..." : "Save Brand"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── EDIT BRAND MODAL ── */}
        {isEditOpen && editBrand && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h2 className="text-xl font-bold">Edit Brand</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Slug: {editBrand.slug}</p>
                </div>
                <button onClick={() => setIsEditOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Brand Name <span className="text-red-500">*</span></label>
                  <input type="text" required autoFocus value={editBrand.name} onChange={e => setEditBrand({ ...editBrand, name: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Logo (optional, replaces existing)</label>
                  {editBrand.logoUrl && (
                    <img src={editBrand.logoUrl} alt="Current logo" className="w-12 h-12 object-contain rounded border border-gray-200 mb-2" />
                  )}
                  <input type="file" accept="image/*" onChange={e => setEditLogoFile(e.target.files?.[0] || null)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                  <button type="submit" disabled={editSaving} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium disabled:opacity-60">
                    {editSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </ThemeProvider>
  );
}
