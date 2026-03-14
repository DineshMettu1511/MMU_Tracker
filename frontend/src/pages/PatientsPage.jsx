import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { UserPlus, Save, AlertCircle, CheckCircle2, Users } from "lucide-react";
import api from "../services/api";
import { addToQueue } from "../services/offlineQueue";
import { useAuth } from "../context/AuthContext";

const PatientsPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [form, setForm] = useState({ name: "", age: "", gender: "male", village: "", diagnosis: "", treatment: "" });
  const [patients, setPatients] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [status, setStatus] = useState({ type: null, message: "" });
  const [loading, setLoading] = useState(false);

  const loadPatients = async () => {
    setListLoading(true);
    try {
      const { data } = await api.get("/patients");
      setPatients(Array.isArray(data) ? data : []);
    } catch (_error) {
      setPatients([]);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });
    setLoading(true);
    const payload = { ...form, age: Number(form.age) };
    if (!navigator.onLine) {
      await addToQueue("add_patient", payload);
      setStatus({ type: "offline", message: "Saved offline. Will sync automatically." });
      setLoading(false);
      return;
    }
    try {
      await api.post("/patients", payload);
      setStatus({ type: "success", message: "Patient registered successfully!" });
      setForm({ name: "", age: "", gender: "male", village: "", diagnosis: "", treatment: "" });
      await loadPatients();
    } catch (_error) {
      await addToQueue("add_patient", payload);
      setStatus({ type: "warning", message: "Network issue. Added to offline queue." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
          <UserPlus size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">{t("patientRegistration")}</h2>
          <p className="text-sm text-slate-400">
            {isAdmin ? "Admin view: review patient records across teams." : "Fill in the details to add a new patient record."}
          </p>
        </div>
      </div>

      {!isAdmin && (
        <form className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/5 space-y-5" onSubmit={submit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Full Name</label>
              <input className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder-slate-500" placeholder="e.g. John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Age</label>
              <input className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder-slate-500" placeholder="e.g. 25" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Gender</label>
              <select className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Village</label>
              <input className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder-slate-500" placeholder={t("village")} value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Diagnosis</label>
            <input className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder-slate-500" placeholder={t("diagnosis")} value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Treatment Plan</label>
            <textarea className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder-slate-500 min-h-[80px] resize-none" placeholder={t("treatment")} value={form.treatment} onChange={(e) => setForm({ ...form, treatment: e.target.value })} />
          </div>
          <button className={`w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:shadow-blue-500/30 active:scale-[0.98] ${loading ? "opacity-70" : ""}`} type="submit" disabled={loading}>
            {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Save size={18} />}
            {t("submit")}
          </button>
          {status.message && (
            <div className={`flex items-center gap-3 rounded-xl p-3 text-sm font-medium animate-fade-in ${
              status.type === "success" ? "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20" :
              status.type === "offline" ? "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20" :
              "bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/20"
            }`}>
              {status.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {status.message}
            </div>
          )}
        </form>
      )}

      <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Recent Patients</h3>
          <button className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-white/20 transition-colors" onClick={loadPatients} type="button">
            Refresh
          </button>
        </div>
        {listLoading ? (
          <p className="text-sm text-slate-400">Loading patient records...</p>
        ) : patients.length === 0 ? (
          <div className="text-center py-8">
            <Users size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-sm text-slate-400">No patient records found yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {patients.slice(0, 25).map((patient) => (
              <div className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/5 transition-all hover:bg-white/[0.05]" key={patient._id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-white">{patient.name}</p>
                  <p className="text-[10px] text-slate-500">{new Date(patient.createdAt).toLocaleString()}</p>
                </div>
                <p className="text-sm text-slate-400 mt-1">{patient.gender}, {patient.age} | {patient.village}</p>
                <p className="mt-1 text-sm text-slate-500">
                  Dx: {patient.diagnosis || "N/A"} | Rx: {patient.treatment || "N/A"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientsPage;
