import { useEffect, useState } from "react";
import { Home, Truck, User, MapPin, Plus, Edit, Trash, PlayCircle, X, Check, AlertTriangle, Navigation } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const UnitsPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isStaff = user?.role === "mmu_staff";
  
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingDeploys, setPendingDeploys] = useState({}); // unitId -> request info
  
  // Deploy State
  const [deployingId, setDeployingId] = useState(null);
  const [deployForm, setDeployForm] = useState({ driverName: "", members: "" });

  // Admin Edit State
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ vehicleNumber: "", doctorName: "", driverName: "" });

  // Admin Add State
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ unitId: "", vehicleNumber: "", driverName: "", doctorName: "", district: "", members: "" });
  const [addLoading, setAddLoading] = useState(false);

  const loadData = async () => {
    try {
      const [unitsRes, reqRes] = await Promise.all([
        api.get("/units"),
        api.get("/requests")
      ]);
      setUnits(unitsRes.data);

      // Build a map of unitId -> approved request(s) that need deployment
      const deployMap = {};
      (reqRes.data || []).forEach((req) => {
        if (req.status === "approved" && req.assignedUnitId) {
          deployMap[req.assignedUnitId] = req;
        }
      });
      setPendingDeploys(deployMap);
    } catch (_error) {
      setUnits([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeploy = async (u) => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const payload = {
          driverName: deployForm.driverName || u.driverName,
          members: deployForm.members ? deployForm.members.split(',').map(m => m.trim()) : u.members,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };

        await api.patch(`/units/${u._id}/deploy`, payload);

        // Also deploy the linked request if exists
        const linkedRequest = pendingDeploys[u.unitId];
        if (linkedRequest) {
          await api.patch(`/requests/${linkedRequest._id}/deploy`, {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        }

        alert(`MMU ${u.unitId} deployed successfully! Location pinned on map.`);
        setDeployingId(null);
        loadData();
      } catch (err) {
        console.error(err);
        alert("Failed to deploy MMU.");
      }
    }, () => {
      alert("Please allow location access to deploy the MMU.");
    });
  };

  const handleEditSave = async (u) => {
    try {
      await api.put(`/units/${u._id}`, editForm);
      setEditingId(null);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to update unit.");
    }
  };

  const handleUndeploy = async (u) => {
    if (window.confirm(`Are you sure you want to undeploy MMU ${u.unitId}?`)) {
      try {
        await api.put(`/units/${u._id}`, { status: "inactive" });
        loadData();
      } catch (err) {
        console.error(err);
        alert("Failed to undeploy unit.");
      }
    }
  };

  const handleAddUnit = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    try {
      const payload = {
        ...addForm,
        members: addForm.members ? addForm.members.split(",").map(m => m.trim()) : []
      };
      await api.post("/units", payload);
      setShowAddForm(false);
      setAddForm({ unitId: "", vehicleNumber: "", driverName: "", doctorName: "", district: "", members: "" });
      loadData();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to add unit.");
    } finally {
      setAddLoading(false);
    }
  };

  const handleDelete = async (u) => {
    if (window.confirm(`Delete MMU ${u.unitId}? This cannot be undone.`)) {
      try {
        await api.put(`/units/${u._id}`, { status: "inactive" });
        loadData();
      } catch (err) {
        console.error(err);
        alert("Failed to delete unit.");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-500" />
        <p className="font-medium text-slate-400">Loading units...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
            <Home size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">MMU Fleet Status</h2>
            <p className="text-sm text-slate-400">Overview of all mobile units and assignments.</p>
          </div>
        </div>
        
        {isAdmin && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-95"
          >
            {showAddForm ? <X size={16} /> : <Plus size={16} />}
            {showAddForm ? "Cancel" : "Add Unit"}
          </button>
        )}
      </div>

      {/* Add Unit Form */}
      {isAdmin && showAddForm && (
        <form className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/5 space-y-5 animate-fade-in" onSubmit={handleAddUnit}>
          <h3 className="text-lg font-bold text-white">Add New MMU Unit</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Unit ID", key: "unitId", placeholder: "e.g. MMU-006" },
              { label: "Vehicle Number", key: "vehicleNumber", placeholder: "e.g. AP-12-AB-1234" },
              { label: "Doctor Name", key: "doctorName", placeholder: "e.g. Dr. Sharma" },
              { label: "Driver Name", key: "driverName", placeholder: "e.g. Ramesh" },
              { label: "District", key: "district", placeholder: "e.g. District 1" },
              { label: "Staff Members", key: "members", placeholder: "Comma separated" }
            ].map((field) => (
              <div key={field.key} className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{field.label}</label>
                <input
                  className="w-full rounded-lg bg-slate-800/60 px-3 py-2.5 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder-slate-500"
                  placeholder={field.placeholder}
                  value={addForm[field.key]}
                  onChange={(e) => setAddForm({ ...addForm, [field.key]: e.target.value })}
                  required={field.key !== "members"}
                />
              </div>
            ))}
          </div>
          <button
            className={`flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-emerald-400 ${addLoading ? "opacity-70" : ""}`}
            disabled={addLoading}
            type="submit"
          >
            {addLoading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Plus size={16} />}
            Create Unit
          </button>
        </form>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {units.length === 0 ? (
          <div className="col-span-full py-12 text-center">
            <Truck size={36} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 font-medium">No units found.</p>
          </div>
        ) : (
          units.map((u) => {
            const pendingRequest = pendingDeploys[u.unitId];
            const hasPendingDeploy = !!pendingRequest;

            return (
              <div className={`rounded-2xl bg-white/5 p-5 ring-1 transition-all duration-300 hover:bg-white/[0.07] ${
                u.status === 'active' ? 'ring-emerald-500/30' : hasPendingDeploy ? 'ring-amber-500/30' : 'ring-white/5'
              }`} key={u._id}>

                {/* ═══ TO BE DEPLOYED BANNER ═══ */}
                {hasPendingDeploy && u.status !== 'active' && (
                  <div className="mb-4 -mx-5 -mt-5 rounded-t-2xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-5 py-3 ring-1 ring-amber-500/10">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle size={14} className="text-amber-400 animate-pulse" />
                      <span className="text-xs font-black uppercase tracking-wider text-amber-400">Deployment Pending</span>
                    </div>
                    <p className="text-[11px] text-amber-200/80 leading-relaxed">
                      <strong>{pendingRequest.village}, {pendingRequest.district}</strong> — {pendingRequest.reason?.slice(0, 80)}{pendingRequest.reason?.length > 80 ? "..." : ""}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        pendingRequest.urgency === 'critical' ? 'bg-rose-500/20 text-rose-300' :
                        pendingRequest.urgency === 'high' ? 'bg-orange-500/20 text-orange-300' :
                        'bg-amber-500/20 text-amber-300'
                      }`}>
                        {pendingRequest.urgency}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Requested by {pendingRequest.requesterName}
                      </span>
                    </div>

                    {/* Quick deploy button for staff directly from banner */}
                    {isStaff && deployingId !== u._id && (
                      <button
                        onClick={() => { setDeployingId(u._id); setDeployForm({ driverName: u.driverName, members: u.members?.join(", ") || "" }); }}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 py-2 text-xs font-bold text-white shadow-lg shadow-amber-500/20 transition-all hover:shadow-amber-500/30 active:scale-[0.98]"
                      >
                        <Navigation size={14} /> Deploy Now for This Request
                      </button>
                    )}
                  </div>
                )}

                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-slate-400">
                    <Truck size={20} />
                  </div>
                  <span className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ring-1 ${
                    u.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20' : 
                    hasPendingDeploy ? 'bg-amber-500/10 text-amber-400 ring-amber-500/20' :
                    'bg-white/5 text-slate-400 ring-white/10'
                  }`}>
                    {u.status === 'active' ? 'DEPLOYED' : hasPendingDeploy ? 'AWAITING DEPLOY' : u.status}
                  </span>
                </div>
                
                <h3 className="mb-1 text-lg font-bold text-white">{u.unitId}</h3>
                <p className="mb-4 text-sm font-medium text-slate-400">{u.vehicleNumber}</p>
                
                <div className="space-y-2.5 border-t border-white/5 pt-4">
                  <div className="flex items-start gap-3 text-sm text-slate-300">
                    <User size={14} className="mt-0.5 text-slate-500" />
                    <div>
                      <p>Dr. {u.doctorName}</p>
                      <p className="text-[10px] text-slate-500">Driver: {u.driverName}</p>
                      {u.members?.length > 0 && (
                        <p className="text-[10px] text-slate-500">Staff: {u.members.join(", ")}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <MapPin size={14} className="text-slate-500" />
                    <span>{u.district}</span>
                  </div>
                  {u.currentLocation && (
                    <div className="flex items-center gap-3 text-xs text-emerald-400">
                      <MapPin size={12} className="text-emerald-500" />
                      <span>{u.currentLocation.latitude.toFixed(4)}, {u.currentLocation.longitude.toFixed(4)}</span>
                    </div>
                  )}
                </div>

                {/* Staff Deploy Form (for non-banner deploys) */}
                {isStaff && u.status === 'inactive' && !hasPendingDeploy && deployingId !== u._id && (
                  <button 
                    onClick={() => { setDeployingId(u._id); setDeployForm({ driverName: u.driverName, members: u.members?.join(", ") || "" }); }}
                    className="mt-4 flex w-full justify-center items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-2.5 text-sm font-bold text-emerald-400 transition-all hover:bg-emerald-500/20 ring-1 ring-emerald-500/20"
                  >
                    <PlayCircle size={16} /> Deploy MMU
                  </button>
                )}

                {deployingId === u._id && (
                  <div className="mt-4 space-y-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/5 animate-fade-in">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Update Driver</label>
                      <input 
                        className="w-full rounded-lg bg-slate-800/60 px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:ring-emerald-500/50" 
                        value={deployForm.driverName} 
                        onChange={e => setDeployForm({...deployForm, driverName: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Staff Members (comma separated)</label>
                      <input 
                        className="w-full rounded-lg bg-slate-800/60 px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:ring-emerald-500/50" 
                        value={deployForm.members} 
                        onChange={e => setDeployForm({...deployForm, members: e.target.value})}
                      />
                    </div>
                    <div className="pt-1 flex gap-2">
                      <button onClick={() => handleDeploy(u)} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 py-2 text-xs font-bold text-white hover:bg-emerald-400">
                        <Check size={14} /> Confirm Deploy
                      </button>
                      <button onClick={() => setDeployingId(null)} className="flex-1 rounded-lg bg-white/10 py-2 text-xs font-bold text-slate-300 hover:bg-white/20">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Admin Actions */}
                {isAdmin && editingId !== u._id && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/5 pt-4">
                    {u.status === 'active' && (
                      <button onClick={() => handleUndeploy(u)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-500/10 py-2 text-xs font-bold text-amber-400 hover:bg-amber-500/20 ring-1 ring-amber-500/20">
                        Undeploy
                      </button>
                    )}
                    <button onClick={() => { setEditingId(u._id); setEditForm({ vehicleNumber: u.vehicleNumber, doctorName: u.doctorName, driverName: u.driverName }); }} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/5 py-2 text-xs font-bold text-slate-300 hover:bg-white/10 ring-1 ring-white/5">
                      <Edit size={12} /> Edit
                    </button>
                    <button onClick={() => handleDelete(u)} className="flex items-center justify-center gap-1.5 rounded-lg bg-rose-500/10 py-2 px-3 text-xs font-bold text-rose-400 hover:bg-rose-500/20 ring-1 ring-rose-500/20">
                      <Trash size={12} />
                    </button>
                  </div>
                )}

                {isAdmin && editingId === u._id && (
                  <div className="mt-4 space-y-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/5 animate-fade-in">
                    {[
                      { label: "Vehicle Number", key: "vehicleNumber" },
                      { label: "Doctor Name", key: "doctorName" },
                      { label: "Driver Name", key: "driverName" }
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="text-[10px] font-bold text-slate-400 uppercase">{field.label}</label>
                        <input
                          className="w-full rounded-lg bg-slate-800/60 px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:ring-emerald-500/50"
                          value={editForm[field.key]}
                          onChange={e => setEditForm({...editForm, [field.key]: e.target.value})}
                        />
                      </div>
                    ))}
                    <div className="pt-1 flex gap-2">
                      <button onClick={() => handleEditSave(u)} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 py-2 text-xs font-bold text-white hover:bg-emerald-400">
                        <Check size={14} /> Save
                      </button>
                      <button onClick={() => setEditingId(null)} className="flex-1 rounded-lg bg-white/10 py-2 text-xs font-bold text-slate-300 hover:bg-white/20">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default UnitsPage;
