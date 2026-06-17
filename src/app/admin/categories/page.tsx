"use client";

import { useState, useEffect } from "react";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Plus, Edit2, Trash2, X } from "lucide-react";

const theme = createTheme({
  palette: { primary: { main: "#0033A0" }, secondary: { main: "#E31837" } },
  typography: { fontFamily: "var(--font-poppins)" },
});

export default function AdminCategoriesPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ pageSize: 10, page: 0 });

  // Add modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Edit modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editRow, setEditRow] = useState<any>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (data.success) {
        setRows(data.data.map((c: any) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          imageUrl: c.imageUrl || "",
          description: c.description || "",
          productCount: c._count?.products || 0,
          date: new Date(c.createdAt).toISOString().split("T")[0],
        })));
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category? Products in it will lose their category.")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) setRows(prev => prev.filter(r => r.id !== id));
    else alert("Failed to delete — category may have linked products.");
  };

  const openEdit = (row: any) => { setEditRow({ ...row }); setEditImageFile(null); setIsEditOpen(true); };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    
    setUploading(true);
    try {
      let imageUrl = null;
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("folder", "categories");
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.url) imageUrl = uploadData.url;
      }

      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, imageUrl }),
      });
      if (res.ok) { setIsAddOpen(false); setNewName(""); setImageFile(null); fetchCategories(); }
    } catch (e) {
      console.error(e);
      alert("Failed to save category");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      let imageUrl = editRow.imageUrl; // Keep existing if not changed
      if (editImageFile) {
        const formData = new FormData();
        formData.append("file", editImageFile);
        formData.append("folder", "categories");
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.url) imageUrl = uploadData.url;
      }

      const res = await fetch(`/api/categories/${editRow.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name: editRow.name, 
          description: editRow.description,
          ...(imageUrl ? { imageUrl } : {}) 
        }),
      });
      if (res.ok) { setIsEditOpen(false); fetchCategories(); }
      else alert("Failed to update category.");
    } catch (e) { console.error(e); }
    finally { setEditLoading(false); }
  };

  const columns: GridColDef[] = [
    {
      field: "imageUrl", headerName: "Image", width: 70, sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center overflow-hidden my-1">
          {params.value
            ? <img src={params.value} alt="" className="w-full h-full object-cover" />
            : <span className="text-[8px] text-gray-400">IMG</span>}
        </div>
      ),
    },
    { field: "name", headerName: "Category Name", flex: 1, minWidth: 200 },
    { field: "slug", headerName: "Slug", width: 200 },
    { field: "description", headerName: "Description", flex: 1, minWidth: 200 },
    { field: "productCount", headerName: "Products", type: "number", width: 110 },
    { field: "date", headerName: "Created", width: 120 },
    {
      field: "actions", headerName: "Actions", width: 100, sortable: false,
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
            <p className="text-sm text-gray-500 mt-1">Manage product categories</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium transition-colors shadow-sm" onClick={() => setIsAddOpen(true)}>
            <Plus size={16} /> Add Category
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden" style={{ height: 500, width: "100%" }}>
          <DataGrid
            rows={rows} columns={columns} loading={loading}
            paginationModel={paginationModel} onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[10, 25, 50]} checkboxSelection disableRowSelectionOnClick
            sx={{
              border: "none",
              "& .MuiDataGrid-cell:focus-within": { outline: "none" },
              "& .MuiDataGrid-columnHeader:focus-within": { outline: "none" },
              "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" },
              "& .MuiDataGrid-row:hover": { backgroundColor: "#f3f4f6" },
            }}
          />
        </div>

        {/* ── ADD MODAL ── */}
        {isAddOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold">Add New Category</h2>
                <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveAdd} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
                  <input type="text" required autoFocus value={newName} onChange={e => setNewName(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" placeholder="e.g. Brakes" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                  <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                  <button type="submit" disabled={uploading} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium disabled:opacity-60">
                    {uploading ? "Saving..." : "Save Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── EDIT MODAL ── */}
        {isEditOpen && editRow && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h2 className="text-xl font-bold">Edit Category</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Slug: {editRow.slug}</p>
                </div>
                <button onClick={() => setIsEditOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
                  <input type="text" required autoFocus value={editRow.name} onChange={e => setEditRow({ ...editRow, name: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image (Optional, replace existing)</label>
                  <input type="file" accept="image/*" onChange={e => setEditImageFile(e.target.files?.[0] || null)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea rows={3} value={editRow.description} onChange={e => setEditRow({ ...editRow, description: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary resize-none" />
                </div>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                  <button type="submit" disabled={editLoading} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium disabled:opacity-60">
                    {editLoading ? "Saving…" : "Save Changes"}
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
