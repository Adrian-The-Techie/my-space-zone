"use client";

import { useState, useEffect } from "react";
import { Plus, ChevronDown, ChevronRight, Car, Edit2, Trash2, X } from "lucide-react";

type VehicleModel = {
  id: string;
  name: string;
  yearStart: number | null;
  yearEnd: number | null;
  engine: string | null;
  fuelType: string | null;
  transmission: string | null;
};

type Vehicle = {
  id: string;
  make: string;
  models: VehicleModel[];
};

const emptyModel = { name: "", yearStart: "", yearEnd: "", engine: "", fuelType: "", transmission: "" };

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Add Make
  const [showMakeModal, setShowMakeModal] = useState(false);
  const [newMake, setNewMake] = useState("");
  const [newMakeImageFile, setNewMakeImageFile] = useState<File | null>(null);
  const [makeSaving, setMakeSaving] = useState(false);

  // Edit Make
  const [showEditMakeModal, setShowEditMakeModal] = useState(false);
  const [editVehicle, setEditVehicle] = useState<Vehicle | null>(null);
  const [editMakeName, setEditMakeName] = useState("");
  const [editMakeImageFile, setEditMakeImageFile] = useState<File | null>(null);
  const [editMakeSaving, setEditMakeSaving] = useState(false);

  // Add Model
  const [showModelModal, setShowModelModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [newModel, setNewModel] = useState({ ...emptyModel });

  // Edit Model
  const [showEditModelModal, setShowEditModelModal] = useState(false);
  const [editModel, setEditModel] = useState<any>(null);
  const [editModelVehicleId, setEditModelVehicleId] = useState<string>("");

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/vehicles");
      const data = await res.json();
      if (data.success) setVehicles(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchVehicles(); }, []);

  // ── Vehicle Make handlers ──
  const handleSaveMake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMake.trim()) return;
    setMakeSaving(true);
    try {
      let imageUrl = null;
      if (newMakeImageFile) {
        const fd = new FormData();
        fd.append("file", newMakeImageFile);
        fd.append("folder", "vehicles");
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        const d = await r.json();
        if (d.url) imageUrl = d.url;
      }
      const res = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ make: newMake, imageUrl }),
      });
      if (res.ok) { setShowMakeModal(false); setNewMake(""); setNewMakeImageFile(null); fetchVehicles(); }
    } catch (err) { console.error(err); alert("Failed to save vehicle make."); }
    finally { setMakeSaving(false); }
  };

  const openEditMake = (v: Vehicle) => {
    setEditVehicle(v);
    setEditMakeName(v.make);
    setEditMakeImageFile(null);
    setShowEditMakeModal(true);
  };

  const handleSaveEditMake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editVehicle || !editMakeName.trim()) return;
    setEditMakeSaving(true);
    try {
      let imageUrl = null;
      if (editMakeImageFile) {
        const fd = new FormData();
        fd.append("file", editMakeImageFile);
        fd.append("folder", "vehicles");
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        const d = await r.json();
        if (d.url) imageUrl = d.url;
      }
      const res = await fetch(`/api/vehicles/${editVehicle.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ make: editMakeName, ...(imageUrl ? { imageUrl } : {}) }),
      });
      if (res.ok) { setShowEditMakeModal(false); fetchVehicles(); }
      else alert("Failed to update make.");
    } catch (err) { console.error(err); }
    finally { setEditMakeSaving(false); }
  };

  const handleDeleteMake = async (id: string) => {
    if (!confirm("Delete this vehicle make and all its models?")) return;
    const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
    if (res.ok) fetchVehicles();
    else alert("Failed to delete vehicle make.");
  };

  // ── Vehicle Model handlers ──
  const openAddModel = (v: Vehicle) => {
    setSelectedVehicle(v);
    setNewModel({ ...emptyModel });
    setShowModelModal(true);
  };

  const handleSaveModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle || !newModel.name.trim()) return;
    const res = await fetch(`/api/vehicles/${selectedVehicle.id}/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newModel),
    });
    if (res.ok) {
      setShowModelModal(false);
      setNewModel({ ...emptyModel });
      setExpandedId(selectedVehicle.id);
      fetchVehicles();
    }
  };

  const openEditModel = (vehicleId: string, model: VehicleModel) => {
    setEditModelVehicleId(vehicleId);
    setEditModel({
      id: model.id,
      name: model.name,
      yearStart: model.yearStart?.toString() ?? "",
      yearEnd: model.yearEnd?.toString() ?? "",
      engine: model.engine ?? "",
      fuelType: model.fuelType ?? "",
      transmission: model.transmission ?? "",
    });
    setShowEditModelModal(true);
  };

  const handleSaveEditModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModel) return;
    const res = await fetch(`/api/vehicles/${editModelVehicleId}/models/${editModel.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editModel),
    });
    if (res.ok) { setShowEditModelModal(false); fetchVehicles(); }
    else alert("Failed to update model.");
  };

  const handleDeleteModel = async (vehicleId: string, modelId: string) => {
    if (!confirm("Delete this model?")) return;
    const res = await fetch(`/api/vehicles/${vehicleId}/models/${modelId}`, { method: "DELETE" });
    if (res.ok) fetchVehicles();
    else alert("Failed to delete model.");
  };

  // ── Shared modal field component ──
  const ModelFields = ({ data, setData }: { data: any; setData: (v: any) => void }) => (
    <>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Model Name <span className="text-red-500">*</span></label>
        <input type="text" required autoFocus value={data.name} onChange={e => setData({ ...data, name: e.target.value })}
          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" placeholder="e.g. Prado 150, Hilux GD6" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Year From</label>
          <input type="number" value={data.yearStart} min="1950" max="2030" onChange={e => setData({ ...data, yearStart: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" placeholder="e.g. 2010" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Year To <span className="text-gray-400 text-xs">(blank = present)</span></label>
          <input type="number" value={data.yearEnd} min="1950" max="2030" onChange={e => setData({ ...data, yearEnd: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" placeholder="e.g. 2020" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Engine</label>
          <input type="text" value={data.engine} onChange={e => setData({ ...data, engine: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" placeholder="e.g. 2GD-FTV" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fuel Type</label>
          <select value={data.fuelType} onChange={e => setData({ ...data, fuelType: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary">
            <option value="">— Select —</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Electric">Electric</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Transmission</label>
          <select value={data.transmission} onChange={e => setData({ ...data, transmission: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary">
            <option value="">— Select —</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
            <option value="CVT">CVT</option>
          </select>
        </div>
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Vehicles</h1>
          <p className="text-sm text-gray-500 mt-1">Manage vehicle makes and their models</p>
        </div>
        <button onClick={() => setShowMakeModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} /> Add Vehicle Make
        </button>
      </div>

      {/* Vehicle List */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-400">Loading vehicles…</div>
      ) : vehicles.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-400">
          No vehicles yet. Click "Add Vehicle Make" to start.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100">
          {vehicles.map((vehicle) => {
            const isExpanded = expandedId === vehicle.id;
            return (
              <div key={vehicle.id}>
                {/* Make Row */}
                <div className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                  {/* Expand toggle */}
                  <div className="flex items-center gap-3 cursor-pointer flex-1" onClick={() => setExpandedId(isExpanded ? null : vehicle.id)}>
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Car size={16} className="text-primary" />
                    </div>
                    <div>
                      <span className="font-semibold text-gray-800">{vehicle.make}</span>
                      <span className="ml-3 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                        {vehicle.models.length} model{vehicle.models.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button onClick={() => openAddModel(vehicle)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-xs font-medium transition-colors">
                      <Plus size={13} /> Add Model
                    </button>
                    <button onClick={() => openEditMake(vehicle)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Edit Make">
                      <Edit2 size={15} />
                    </button>
                    <button onClick={() => handleDeleteMake(vehicle.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors" title="Delete Make">
                      <Trash2 size={15} />
                    </button>
                    <div className="cursor-pointer pl-1" onClick={() => setExpandedId(isExpanded ? null : vehicle.id)}>
                      {isExpanded ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronRight size={18} className="text-gray-400" />}
                    </div>
                  </div>
                </div>

                {/* Models Table */}
                {isExpanded && (
                  <div className="bg-gray-50 border-t border-gray-100">
                    {vehicle.models.length === 0 ? (
                      <div className="px-12 py-5 text-sm text-gray-400 italic">No models added yet.</div>
                    ) : (
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                            <th className="px-12 py-2.5 text-left font-medium">Model</th>
                            <th className="px-4 py-2.5 text-left font-medium">Year From</th>
                            <th className="px-4 py-2.5 text-left font-medium">Year To</th>
                            <th className="px-4 py-2.5 text-left font-medium">Engine</th>
                            <th className="px-4 py-2.5 text-left font-medium">Fuel</th>
                            <th className="px-4 py-2.5 text-left font-medium">Transmission</th>
                            <th className="px-4 py-2.5 text-left font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {vehicle.models.map((model) => (
                            <tr key={model.id} className="hover:bg-gray-100/50">
                              <td className="px-12 py-3 font-medium text-gray-800">{model.name}</td>
                              <td className="px-4 py-3 text-gray-600">{model.yearStart ?? "—"}</td>
                              <td className="px-4 py-3 text-gray-600">{model.yearEnd ?? "Present"}</td>
                              <td className="px-4 py-3 text-gray-500 text-xs">{model.engine ?? "—"}</td>
                              <td className="px-4 py-3 text-gray-500 text-xs">{model.fuelType ?? "—"}</td>
                              <td className="px-4 py-3 text-gray-500 text-xs">{model.transmission ?? "—"}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <button onClick={() => openEditModel(vehicle.id, model)} className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Edit Model">
                                    <Edit2 size={14} />
                                  </button>
                                  <button onClick={() => handleDeleteModel(vehicle.id, model.id)} className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors" title="Delete Model">
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── ADD MAKE MODAL ── */}
      {showMakeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold">Add Vehicle Make</h2>
              <button onClick={() => setShowMakeModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveMake}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Make Name <span className="text-red-500">*</span></label>
                <input type="text" required autoFocus value={newMake} onChange={e => setNewMake(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" placeholder="e.g. Toyota" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Logo / Image</label>
                <input type="file" accept="image/*" onChange={e => setNewMakeImageFile(e.target.files?.[0] || null)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowMakeModal(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" disabled={makeSaving} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium disabled:opacity-60">
                  {makeSaving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT MAKE MODAL ── */}
      {showEditMakeModal && editVehicle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold">Edit Vehicle Make</h2>
              <button onClick={() => setShowEditMakeModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveEditMake}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Make Name <span className="text-red-500">*</span></label>
                <input type="text" required autoFocus value={editMakeName} onChange={e => setEditMakeName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Logo / Image (optional, replaces existing)</label>
                <input type="file" accept="image/*" onChange={e => setEditMakeImageFile(e.target.files?.[0] || null)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-primary" />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowEditMakeModal(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" disabled={editMakeSaving} className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium disabled:opacity-60">
                  {editMakeSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── ADD MODEL MODAL ── */}
      {showModelModal && selectedVehicle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-1">
              <h2 className="text-xl font-bold">Add Model</h2>
              <button onClick={() => setShowModelModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <p className="text-sm text-gray-500 mb-5">Under: <span className="font-semibold text-primary">{selectedVehicle.make}</span></p>
            <form onSubmit={handleSaveModel} className="space-y-4">
              <ModelFields data={newModel} setData={setNewModel} />
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModelModal(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium">Save Model</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT MODEL MODAL ── */}
      {showEditModelModal && editModel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold">Edit Model</h2>
              <button onClick={() => setShowEditModelModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveEditModel} className="space-y-4">
              <ModelFields data={editModel} setData={setEditModel} />
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowEditModelModal(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-medium">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
