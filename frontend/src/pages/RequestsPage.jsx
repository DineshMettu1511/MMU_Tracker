import { useState, useEffect } from "react";
import {
  Send, CheckCircle2, XCircle, MapPin, Clock, Truck,
  AlertTriangle, ChevronDown, Navigation
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
  pending:  { bg: "bg-amber-500/10", text: "text-amber-400", ring: "ring-amber-500/20", icon: Clock },
  approved: { bg: "bg-blue-500/10", text: "text-blue-400", ring: "ring-blue-500/20", icon: CheckCircle2 },
  deployed: { bg: "bg-emerald-500/10", text: "text-emerald-400", ring: "ring-emerald-500/20", icon: MapPin },
  rejected: { bg: "bg-rose-500/10", text: "text-rose-400", ring: "ring-rose-500/20", icon: XCircle }
};

const urgencyStyles = {
  low:      { bg: "bg-slate-500/10", text: "text-slate-400" },
  medium:   { bg: "bg-amber-500/10", text: "text-amber-400" },
  high:     { bg: "bg-orange-500/10", text: "text-orange-400" },
  critical: { bg: "bg-rose-500/10", text: "text-rose-400" }
};

const RequestsPage = () => {
  const { user } = useAuth();
  const role = user?.role;
  const [requests, setRequests] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  // User form
  const [form, setForm] = useState({ village: "", district: user?.district || "", reason: "", urgency: "medium" });
  const [formStatus, setFormStatus] = useState({ type: null, message: "" });
  const [formLoading, setFormLoading] = useState(false);

  // Admin assign
  const [assigningId, setAssigningId] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState("");

  const loadData = async () => {
    try {
      const [reqRes, unitRes] = await Promise.all([
        api.get("/requests"),
        role !== "user" ? api.get("/units") : Promise.resolve({ data: [] })
      ]);
      setRequests(reqRes.data);
      setUnits(unitRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // User: create request
  const onSubmitRequest = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormStatus({ type: null, message: "" });
    try {
      await api.post("/requests", form);
      setFormStatus({ type: "success", message: "Request submitted successfully!" });
      setForm({ village: "", district: user?.district || "", reason: "", urgency: "medium" });
      loadData();
    } catch (err) {
      setFormStatus({ type: "error", message: err?.response?.data?.message || "Failed to submit request" });
    } finally {
      setFormLoading(false);
    }
  };

  // Admin: approve
  const handleApprove = async (id) => {
    if (!selectedUnit) return alert("Please select a unit to assign");
    setActionLoading(id);
    try {
      await api.patch(`/requests/${id}/approve`, { assignedUnitId: selectedUnit });
      setAssigningId(null);
      setSelectedUnit("");
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to approve request");
    } finally {
      setActionLoading(null);
    }
  };

  // Admin: reject
  const handleReject = async (id) => {
    if (!window.confirm("Reject this request?")) return;
    setActionLoading(id);
    try {
      await api.patch(`/requests/${id}/reject`, {});
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to reject request");
    } finally {
      setActionLoading(null);
    }
  };

  // Staff: deploy
  const handleDeploy = async (id) => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }
    setActionLoading(id);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await api.patch(`/requests/${id}/deploy`, {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          loadData();
        } catch (err) {
          console.error(err);
          alert("Failed to deploy");
        } finally {
          setActionLoading(null);
        }
      },
      () => {
        alert("Please allow location access");
        setActionLoading(null);
      }
    );
  };

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-500" />
        <p className="font-medium text-slate-400">Loading requests...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <Send size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">
            {role === "user" ? "Request MMU Service" : role === "admin" ? "Manage MMU Requests" : "Deployment Orders"}
          </h2>
          <p className="text-sm text-slate-400">
            {role === "user"
              ? "Submit a request for a Mobile Medical Unit in your area."
              : role === "admin"
              ? "Review, approve, and assign units to incoming requests."
              : "View and deploy assigned MMU requests."}
          </p>
        </div>
      </div>

      {/* User: Request Form */}
      {role === "user" && (
        <form className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/5 space-y-5" onSubmit={onSubmitRequest}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <MapPin size={14} /> Village
              </label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 placeholder-slate-500"
                placeholder="e.g. Rampur"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Navigation size={14} /> District
              </label>
              <input
                className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 placeholder-slate-500"
                placeholder="e.g. District 1"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Reason / Description</label>
            <textarea
              className="w-full rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 placeholder-slate-500 min-h-[80px] resize-none"
              placeholder="Describe why an MMU is needed at your location..."
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle size={14} /> Urgency
            </label>
            <div className="flex flex-wrap gap-2">
              {["low", "medium", "high", "critical"].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setForm({ ...form, urgency: u })}
                  className={`rounded-lg px-4 py-2 text-xs font-bold capitalize transition-all ring-1 ${
                    form.urgency === u
                      ? `${urgencyStyles[u].bg} ${urgencyStyles[u].text} ring-current`
                      : "bg-white/5 text-slate-400 ring-white/5 hover:bg-white/10"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <button
            className={`w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition-all hover:shadow-cyan-500/30 active:scale-[0.98] ${formLoading ? "opacity-70" : ""}`}
            disabled={formLoading}
            type="submit"
          >
            {formLoading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Send size={18} />}
            Submit Request
          </button>

          {formStatus.message && (
            <div className={`p-3 rounded-xl text-sm font-medium text-center animate-fade-in ${
              formStatus.type === "success"
                ? "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20"
                : "bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/20"
            }`}>
              {formStatus.message}
            </div>
          )}
        </form>
      )}

      {/* Requests List */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">
          {role === "user" ? "Your Requests" : "All Requests"} 
          <span className="ml-2 text-sm font-normal text-slate-500">({requests.length})</span>
        </h3>

        {requests.length === 0 ? (
          <div className="rounded-2xl bg-white/5 p-12 text-center ring-1 ring-white/5">
            <Send size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 font-medium">No requests found</p>
            <p className="text-sm text-slate-500 mt-1">
              {role === "user" ? "Submit your first request above." : "No requests to review yet."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((req) => {
              const style = statusStyles[req.status] || statusStyles.pending;
              const StatusIcon = style.icon;
              const urg = urgencyStyles[req.urgency] || urgencyStyles.medium;

              return (
                <div key={req._id} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/5 space-y-3 transition-all hover:bg-white/[0.07]">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-white">{req.village}, {req.district}</p>
                      <p className="text-xs text-slate-500">by {req.requesterName}</p>
                    </div>
                    <span className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${style.bg} ${style.text} ring-1 ${style.ring}`}>
                      <StatusIcon size={12} />
                      {req.status}
                    </span>
                  </div>

                  {/* Reason */}
                  <p className="text-sm text-slate-300 line-clamp-2">{req.reason}</p>

                  {/* Meta */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${urg.bg} ${urg.text}`}>
                      {req.urgency}
                    </span>
                    {req.assignedUnitId && (
                      <span className="flex items-center gap-1 rounded-md bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-400">
                        <Truck size={10} /> {req.assignedUnitId}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Admin actions */}
                  {role === "admin" && req.status === "pending" && (
                    <div className="pt-2 border-t border-white/5 space-y-2">
                      {assigningId === req._id ? (
                        <div className="space-y-2">
                          <select
                            className="w-full rounded-lg bg-slate-800/60 px-3 py-2 text-xs text-white ring-1 ring-white/10 focus:ring-cyan-500/50"
                            value={selectedUnit}
                            onChange={(e) => setSelectedUnit(e.target.value)}
                          >
                            <option value="">Select unit to assign...</option>
                            {units.filter(u => u.status !== "active").map((u) => (
                              <option key={u._id} value={u.unitId}>{u.unitId} - {u.vehicleNumber}</option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(req._id)}
                              disabled={actionLoading === req._id}
                              className="flex-1 rounded-lg bg-emerald-500 py-1.5 text-xs font-bold text-white hover:bg-emerald-400 transition-colors disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => setAssigningId(null)}
                              className="flex-1 rounded-lg bg-white/10 py-1.5 text-xs font-bold text-slate-300 hover:bg-white/20 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => setAssigningId(req._id)}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/10 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 transition-colors ring-1 ring-emerald-500/20"
                          >
                            <CheckCircle2 size={14} /> Approve & Assign
                          </button>
                          <button
                            onClick={() => handleReject(req._id)}
                            disabled={actionLoading === req._id}
                            className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/20 transition-colors ring-1 ring-rose-500/20 disabled:opacity-50"
                          >
                            <XCircle size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Staff deploy */}
                  {role === "mmu_staff" && req.status === "approved" && (
                    <div className="pt-2 border-t border-white/5">
                      <button
                        onClick={() => handleDeploy(req._id)}
                        disabled={actionLoading === req._id}
                        className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 py-2 text-xs font-bold text-white hover:opacity-90 transition-all disabled:opacity-50"
                      >
                        {actionLoading === req._id ? (
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        ) : (
                          <Navigation size={14} />
                        )}
                        Deploy & Pin Location
                      </button>
                    </div>
                  )}

                  {/* Deployed info */}
                  {req.status === "deployed" && req.location?.latitude && (
                    <div className="pt-2 border-t border-white/5">
                      <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                        <MapPin size={10} /> Deployed at {req.location.latitude.toFixed(4)}, {req.location.longitude.toFixed(4)}
                      </p>
                      {req.deployedAt && (
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {new Date(req.deployedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestsPage;
