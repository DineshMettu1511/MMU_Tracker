import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ClipboardList, Save, MapPin, Navigation, Users } from "lucide-react";
import api from "../services/api";
import { addToQueue } from "../services/offlineQueue";
import { useAuth } from "../context/AuthContext";

const VisitsPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [form, setForm] = useState({ unitId: "", villageName: "", district: "", patientsTreated: 0 });
  const [visits, setVisits] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [status, setStatus] = useState({ type: null, message: "" });
  const [loading, setLoading] = useState(false);
  const [availableUnits, setAvailableUnits] = useState([]);

  useEffect(() => {
    api.get("/units").then(({data}) => setAvailableUnits(data)).catch(() => {});
  }, []);

  const loadVisits = async () => {
    setListLoading(true);
    try {
      const { data } = await api.get("/visits");
      setVisits(Array.isArray(data) ? data : []);
    } catch (_error) {
      setVisits([]);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    loadVisits();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });
    setLoading(true);
    const payload = {
      ...form,
      date: new Date().toISOString(),
      patientsTreated: Number(form.patientsTreated),
      servicesProvided: ["Consultation"]
    };
    if (!navigator.onLine) {
      await addToQueue("create_visit", payload);
      setStatus({ type: "offline", message: "Visit saved offline." });
      setLoading(false);
      return;
    }
    try {
      await api.post("/visits", payload);
      setStatus({ type: "success", message: "Visit logged successfully." });
      setForm({ unitId: "", villageName: "", district: "", patientsTreated: 0 });
      await loadVisits();
    } catch (_error) {
      await addToQueue("create_visit", payload);
      setStatus({ type: "warning", message: "Could not connect. Visit queued offline." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
          <ClipboardList size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Log New Visit</h2>
          <p className="text-sm text-slate-400">
            {isAdmin ? "Admin view: monitor submitted visit logs." : "Record MMU unit visit and patient traffic details."}
          </p>
        </div>
      </div>

      {!isAdmin && (
        <form className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/5 space-y-5" onSubmit={onSubmit}>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Navigation size={14} /> Unit ID
            </label>
            <select className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50" value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} required>
              <option value="" disabled>Select MMU Unit</option>
              {availableUnits.map(u => <option key={u._id} value={u.unitId}>{u.unitId} - {u.vehicleNumber}</option>)}
            </select>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <MapPin size={14} /> Village Name
              </label>
              <input className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500" placeholder="e.g. Rampur" value={form.villageName} onChange={(e) => setForm({ ...form, villageName: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">District</label>
              <input className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500" placeholder="e.g. Pune" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Users size={14} /> Patients Treated
            </label>
            <input className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500" type="number" value={form.patientsTreated} onChange={(e) => setForm({ ...form, patientsTreated: e.target.value })} />
          </div>
          <button className={`w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/30 active:scale-[0.98] ${loading ? "opacity-70" : ""}`} type="submit" disabled={loading}>
            {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Save size={18} />}
            Log Visit Record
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

      <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Recent Visits</h3>
          <button className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-white/20 transition-colors" onClick={loadVisits} type="button">
            Refresh
          </button>
        </div>
        {listLoading ? (
          <p className="text-sm text-slate-400">Loading visit records...</p>
        ) : visits.length === 0 ? (
          <div className="text-center py-8">
            <ClipboardList size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-sm text-slate-400">No visit records found yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {visits.slice(0, 25).map((visit) => (
              <div className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/5 transition-all hover:bg-white/[0.05]" key={visit._id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-white">{visit.unitId} - {visit.villageName}</p>
                  <p className="text-[10px] text-slate-500">{new Date(visit.date).toLocaleString()}</p>
                </div>
                <p className="text-sm text-slate-400">District: {visit.district}</p>
                <p className="text-sm text-slate-400">Patients treated: {visit.patientsTreated || 0}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VisitsPage;
