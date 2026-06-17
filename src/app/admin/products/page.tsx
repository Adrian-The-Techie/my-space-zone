"use client";

import { useState, useEffect } from "react";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Plus, Edit2, Trash2, Download, X } from "lucide-react";

const theme = createTheme({
  palette: { primary: { main: "#0033A0" }, secondary: { main: "#E31837" } },
  typography: { fontFamily: "var(--font-poppins)" },
});

const EMPTY_PRODUCT = { name: "", sku: "", price: "", condition: "NEW", availability: "IN_STOCK", categoryId: "" };

export default function AdminProductsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ pageSize: 10, page: 0 });

  // Add modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({ ...EMPTY_PRODUCT });
  const [categories, setCategories] = useState<any[]>([]);
  const [vehicleModels, setVehicleModels] = useState<any[]>([]);
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Edit modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editSelectedModelIds, setEditSelectedModelIds] = useState<string[]>([]);
  const [modelSearch, setModelSearch] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.success) {
        setRows(data.data.map((p: any) => ({
          id: p.id,
          image: p.images?.[0]?.url || "",
          name: p.name,
          sku: p.sku,
          brand: p.brand?.name || "—",
          category: p.category?.name || "—",
          categoryId: p.categoryId,
          price: p.price,
          condition: p.condition,
          availability: p.availability,
          status: p.availability === "IN_STOCK" ? "In Stock" : p.availability === "OUT_OF_STOCK" ? "Out of Stock" : "On Request",
          compatibilities: p.compatibilities ? p.compatibilities.map((c: any) => c.vehicleModelId) : [],
          date: new Date(p.createdAt).toISOString().split("T")[0],
        })));
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    if (data.success) {
      setCategories(data.data);
      if (data.data.length > 0) setNewProduct(prev => ({ ...prev, categoryId: data.data[0].id }));
    }
  };

  const fetchVehicleModels = async () => {
    const res = await fetch("/api/vehicle-models");
    const data = await res.json();
    if (data.success) setVehicleModels(data.data);
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchVehicleModels();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) setRows(prev => prev.filter(r => r.id !== id));
    else alert("Failed to delete — product may have linked inquiries.");
  };

  const openEdit = (row: any) => {
    setEditProduct({ ...row });
    setEditSelectedModelIds(row.compatibilities || []);
    setEditImageFile(null);
    setIsEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      let imageUrl = null;
      if (editImageFile) {
        const formData = new FormData();
        formData.append("file", editImageFile);
        formData.append("folder", "products");
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.url) imageUrl = uploadData.url;
      }

      const res = await fetch(`/api/products/${editProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editProduct.name,
          sku: editProduct.sku,
          price: editProduct.price ? parseFloat(editProduct.price) : null,
          condition: editProduct.condition,
          availability: editProduct.availability,
          categoryId: editProduct.categoryId,
          compatibleModelIds: editSelectedModelIds,
          ...(imageUrl ? { images: [imageUrl] } : {}),
        }),
      });
      if (res.ok) { setIsEditOpen(false); fetchProducts(); }
      else alert("Failed to update product.");
    } catch (e) { console.error(e); }
    finally { setEditLoading(false); }
  };

  const toggleModelId = (id: string) =>
    setSelectedModelIds(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]);

  const toggleEditModelId = (id: string) =>
    setEditSelectedModelIds(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]);

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name.trim() || !newProduct.sku.trim() || !newProduct.categoryId) {
      alert("Please fill all required fields.");
      return;
    }

    setUploading(true);
    try {
      let imageUrl = null;
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("folder", "products");
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.url) imageUrl = uploadData.url;
      }

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProduct,
          price: newProduct.price ? parseFloat(newProduct.price) : null,
          compatibleModelIds: selectedModelIds,
          ...(imageUrl ? { images: [imageUrl] } : {}),
        }),
      });

      if (res.ok) {
        setIsAddOpen(false);
        setNewProduct({ ...EMPTY_PRODUCT, categoryId: categories[0]?.id || "" });
        setSelectedModelIds([]);
        setImageFile(null);
        fetchProducts();
      } else {
        alert("Failed to save product.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while saving the product.");
    } finally {
      setUploading(false);
    }
  };

  const filteredModels = vehicleModels.filter(m => 
    m.name.toLowerCase().includes(modelSearch.toLowerCase()) || 
    (m.vehicle?.make || "").toLowerCase().includes(modelSearch.toLowerCase())
  );
  
  const groupedModels = filteredModels.reduce((acc: any, model: any) => {
    const make = model.vehicle?.make || "Other";
    if (!acc[make]) acc[make] = [];
    acc[make].push(model);
    return acc;
  }, {});

  const columns: GridColDef[] = [
    {
      field: "image", headerName: "Image", width: 70, sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center overflow-hidden my-1">
          {params.value ? <img src={params.value} alt="" className="w-full h-full object-cover" /> : <span className="text-[8px] text-gray-400">IMG</span>}
        </div>
      ),
    },
    { field: "name", headerName: "Product Name", flex: 1, minWidth: 250 },
    { field: "sku", headerName: "SKU", width: 120 },
    { field: "brand", headerName: "Brand", width: 130 },
    { field: "category", headerName: "Category", width: 150 },
    {
      field: "status", headerName: "Status", width: 130,
      renderCell: (params: GridRenderCellParams) => {
        const colors: Record<string, string> = {
          "In Stock": "bg-green-100 text-green-800",
          "Out of Stock": "bg-red-100 text-red-800",
          "On Request": "bg-yellow-100 text-yellow-800",
        };
        return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[params.value] || "bg-gray-100 text-gray-800"}`}>{params.value}</span>;
      }
    },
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
      )
    }
  ];

  return (
    <ThemeProvider theme={theme}>
      <div className="space-y-6 relative">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Products</h1>
            <p className="text-sm text-gray-500 mt-1">Manage your spare parts inventory</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors">
              <Download size={16} /> Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium transition-colors shadow-sm" onClick={() => setIsAddOpen(true)}>
              <Plus size={16} /> Add Product
            </button>
          </div>
        </div>

        {/* DataGrid */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden" style={{ height: 600, width: "100%" }}>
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

        {/* ── ADD PRODUCT MODAL ── */}
        {isAddOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold">Add New Product</h2>
                <button onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveAdd} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
                  <input type="text" required value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                  <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">SKU <span className="text-red-500">*</span></label>
                    <input type="text" required value={newProduct.sku} onChange={e => setNewProduct({ ...newProduct, sku: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category <span className="text-red-500">*</span></label>
                    <select required value={newProduct.categoryId} onChange={e => setNewProduct({ ...newProduct, categoryId: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary">
                      {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (Ksh)</label>
                    <input type="number" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                    <select value={newProduct.condition} onChange={e => setNewProduct({ ...newProduct, condition: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary">
                      <option value="NEW">New</option>
                      <option value="USED">Used</option>
                      <option value="RECONDITIONED">Reconditioned</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
                    <select value={newProduct.availability} onChange={e => setNewProduct({ ...newProduct, availability: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary">
                      <option value="IN_STOCK">In Stock</option>
                      <option value="OUT_OF_STOCK">Out of Stock</option>
                      <option value="ON_REQUEST">On Request</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Compatible Vehicles <span className="text-xs text-gray-400 font-normal">(tick all that apply)</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="Search by make or model..." 
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary mb-2"
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                  />
                  {Object.keys(groupedModels).length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No matching models found.</p>
                  ) : (
                    <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-lg bg-gray-50 p-2 space-y-2">
                      {Object.entries(groupedModels).map(([make, models]: any) => (
                        <div key={make}>
                          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 px-2">{make}</div>
                          {models.map((m: any) => (
                            <label key={m.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-white cursor-pointer transition-colors">
                              <input type="checkbox" checked={selectedModelIds.includes(m.id)} onChange={() => toggleModelId(m.id)} className="accent-primary w-4 h-4" />
                              <span className="text-sm text-gray-700">
                                {m.name}
                                {(m.yearStart || m.yearEnd) && <span className="text-gray-400 ml-1 text-xs">({m.yearStart ?? "?"}–{m.yearEnd ?? "present"})</span>}
                              </span>
                            </label>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                  {selectedModelIds.length > 0 && <p className="text-xs text-primary mt-1">{selectedModelIds.length} model(s) selected</p>}
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => { setIsAddOpen(false); setSelectedModelIds([]); setImageFile(null); }} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                  <button type="submit" disabled={uploading} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium disabled:opacity-60">
                    {uploading ? "Saving..." : "Save Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── EDIT PRODUCT MODAL ── */}
        {isEditOpen && editProduct && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h2 className="text-xl font-bold">Edit Product</h2>
                  <p className="text-xs text-gray-400 mt-0.5">SKU: {editProduct.sku}</p>
                </div>
                <button onClick={() => setIsEditOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
                  <input type="text" required value={editProduct.name} onChange={e => setEditProduct({ ...editProduct, name: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image (Optional, replace existing)</label>
                  <input type="file" accept="image/*" onChange={e => setEditImageFile(e.target.files?.[0] || null)} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">SKU <span className="text-red-500">*</span></label>
                    <input type="text" required value={editProduct.sku} onChange={e => setEditProduct({ ...editProduct, sku: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select value={editProduct.categoryId || ""} onChange={e => setEditProduct({ ...editProduct, categoryId: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary">
                      {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (Ksh)</label>
                    <input type="number" value={editProduct.price || ""} onChange={e => setEditProduct({ ...editProduct, price: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                    <select value={editProduct.condition} onChange={e => setEditProduct({ ...editProduct, condition: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary">
                      <option value="NEW">New</option>
                      <option value="USED">Used</option>
                      <option value="RECONDITIONED">Reconditioned</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
                    <select value={editProduct.availability} onChange={e => setEditProduct({ ...editProduct, availability: e.target.value })} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary">
                      <option value="IN_STOCK">In Stock</option>
                      <option value="OUT_OF_STOCK">Out of Stock</option>
                      <option value="ON_REQUEST">On Request</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Compatible Vehicles <span className="text-xs text-gray-400 font-normal">(tick all that apply)</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="Search by make or model..." 
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary mb-2"
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                  />
                  {Object.keys(groupedModels).length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No matching models found.</p>
                  ) : (
                    <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-lg bg-gray-50 p-2 space-y-2">
                      {Object.entries(groupedModels).map(([make, models]: any) => (
                        <div key={make}>
                          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 px-2">{make}</div>
                          {models.map((m: any) => (
                            <label key={m.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-white cursor-pointer transition-colors">
                              <input type="checkbox" checked={editSelectedModelIds.includes(m.id)} onChange={() => toggleEditModelId(m.id)} className="accent-primary w-4 h-4" />
                              <span className="text-sm text-gray-700">
                                {m.name}
                                {(m.yearStart || m.yearEnd) && <span className="text-gray-400 ml-1 text-xs">({m.yearStart ?? "?"}–{m.yearEnd ?? "present"})</span>}
                              </span>
                            </label>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                  {editSelectedModelIds.length > 0 && <p className="text-xs text-primary mt-1">{editSelectedModelIds.length} model(s) selected</p>}
                </div>
                <div className="flex justify-end gap-3 pt-2">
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
