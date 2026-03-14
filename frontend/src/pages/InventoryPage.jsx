import { useState, useEffect } from "react";
import { Package, Save, Hash, Calendar, Pill, AlertTriangle } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { addToQueue } from "../services/offlineQueue";

const InventoryPage = () => {
  const [form, setForm] = useState({ unitId: "", medicineName: "", quantity: 0, expiryDate: "" });
  const [status, setStatus] = useState({ type: null, message: "" });
  const [loading, setLoading] = useState(false);
  const [availableUnits, setAvailableUnits] = useState([]);
  const [inventoryList, setInventoryList] = useState([]);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const loadData = async () => {
    try {
      const [unitsRes, invRes] = await Promise.all([
        api.get("/units"),
        api.get("/inventory")
      ]);
      setAvailableUnits(unitsRes.data);
      setInventoryList(invRes.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });
    setLoading(true);
    const payload = { ...form, quantity: Number(form.quantity) };

    if (!navigator.onLine) {
      await addToQueue("update_inventory", payload);
      setStatus({ type: "offline", message: "Inventory update stored offline." });
      setLoading(false);
      return;
    }

    try {
      await api.post("/inventory", payload);
      setStatus({ type: "success", message: "Inventory updated successfully. Quantities have been aggregated." });
      setForm({ unitId: "", medicineName: "", quantity: 0, expiryDate: "" });
      loadData();
    } catch (_error) {
      await addToQueue("update_inventory", payload);
      setStatus({ type: "warning", message: "Connection issue. Update queued offline." });
    } finally {
      setLoading(false);
    }
  };

  // Group inventory by unitId for display
  const groupedInventory = {};
  inventoryList.forEach((item) => {
    if (!groupedInventory[item.unitId]) groupedInventory[item.unitId] = [];
    groupedInventory[item.unitId].push(item);
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
          <Package size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Medicine Inventory</h2>
          <p className="text-sm text-slate-400">
            {isAdmin ? "Update stock levels. Adding existing medicines will aggregate quantities." : "View current stock levels across units."}
          </p>
        </div>
      </div>

      {/* Add Inventory Form (Admin only) */}
      {isAdmin && (
        <form className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/5 space-y-5" onSubmit={onSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Hash size={14} /> Unit
              </label>
              <select
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                value={form.unitId}
                onChange={(e) => setForm({ ...form, unitId: e.target.value })}
                required
              >
                <option value="" disabled>Select MMU Unit</option>
                {availableUnits.map(u => <option key={u._id} value={u.unitId}>{u.unitId} - {u.vehicleNumber}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Pill size={14} /> Medicine Name
              </label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-amber-500/50 placeholder-slate-500"
                placeholder="e.g. Paracetamol"
                value={form.medicineName}
                onChange={(e) => setForm({ ...form, medicineName: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Quantity to Add</label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-amber-500/50 placeholder-slate-500"
                type="number"
                placeholder="0"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Calendar size={14} /> Expiry Date
              </label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="rounded-xl bg-blue-500/5 p-3 ring-1 ring-blue-500/10 flex items-start gap-2">
            <AlertTriangle size={14} className="text-blue-400 mt-0.5 shrink-0" />
            <p className="text-[11px] text-blue-300">
              If this medicine already exists for the selected unit, the quantity will be <strong>added</strong> to the existing stock (not replaced).
            </p>
          </div>

          <button 
            className={`w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-amber-500/20 transition-all hover:shadow-amber-500/30 active:scale-[0.98] ${loading ? "opacity-70" : ""}`} 
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <Save size={18} />
            )}
            Update Inventory
          </button>

          {status.message && (
            <div className={`p-3 rounded-xl text-sm font-medium text-center animate-fade-in ${
              status.type === "success" ? "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20" :
              status.type === "offline" ? "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20" :
              "bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/20"
            }`}>
              {status.message}
            </div>
          )}
        </form>
      )}

      {/* Stock Table */}
      <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/5">
        <h3 className="mb-4 text-lg font-bold text-white">Current Stock Levels</h3>
        {inventoryList.length === 0 ? (
          <div className="text-center py-8">
            <Package size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-sm text-slate-400">No inventory records found.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedInventory).map(([unitId, items]) => (
              <div key={unitId} className="rounded-xl bg-white/[0.03] ring-1 ring-white/5 overflow-hidden">
                <div className="bg-white/5 px-4 py-2.5 flex items-center gap-2">
                  <Hash size={14} className="text-slate-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">{unitId}</span>
                  <span className="text-[10px] text-slate-500">({items.length} items)</span>
                </div>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase">Medicine</th>
                      <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase">Total Qty</th>
                      <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase">Expiry</th>
                      <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase">Last Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item._id} className="border-b border-white/[0.03] hover:bg-white/[0.03] transition-colors">
                        <td className="px-4 py-3 font-medium text-white">{item.medicineName}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
                            item.quantity < 50 ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {item.quantity}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-400 text-xs">{new Date(item.expiryDate).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{new Date(item.lastUpdated || item.updatedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryPage;
