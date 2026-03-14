import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "../services/api";

const activeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const inactiveIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const MapView = () => {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUnits = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/units");
        setUnits(Array.isArray(data) ? data : []);
      } catch (_error) {
        setUnits([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUnits();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchUnits, 30000);
    return () => clearInterval(interval);
  }, []);

  const unitsWithLocation = units.filter((u) => u.currentLocation);
  const unitsWithoutLocation = units.filter((u) => !u.currentLocation);

  return (
    <div className="grid h-full gap-4 p-4 lg:grid-cols-[300px,1fr]">
      <aside className="rounded-xl bg-white/5 p-4 ring-1 ring-white/5 overflow-y-auto">
        <h3 className="text-lg font-bold text-white">Unit Locations</h3>
        <p className="mt-1 text-xs text-slate-400">Track which units are broadcasting GPS.</p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-white/5 p-3 ring-1 ring-white/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total</p>
            <p className="mt-1 text-2xl font-black text-white">{units.length}</p>
          </div>
          <div className="rounded-lg bg-white/5 p-3 ring-1 ring-white/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">On Map</p>
            <p className="mt-1 text-2xl font-black text-emerald-400">{unitsWithLocation.length}</p>
          </div>
        </div>

        {/* Active units */}
        {unitsWithLocation.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Units</p>
            {unitsWithLocation.map((unit) => (
              <div key={unit._id} className="rounded-lg bg-white/[0.03] p-2.5 ring-1 ring-white/5">
                <p className="text-xs font-bold text-white">{unit.unitId}</p>
                <p className="text-[10px] text-slate-400">{unit.district}</p>
                <p className="text-[10px] text-emerald-400">
                  {unit.currentLocation.latitude.toFixed(4)}, {unit.currentLocation.longitude.toFixed(4)}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Missing GPS */}
        {unitsWithoutLocation.length > 0 && (
          <div className="mt-4 rounded-lg bg-amber-500/5 p-3 ring-1 ring-amber-500/10">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Missing GPS ({unitsWithoutLocation.length})</p>
            <ul className="mt-2 space-y-1">
              {unitsWithoutLocation.slice(0, 8).map((unit) => (
                <li className="text-xs text-slate-400" key={unit._id}>
                  {unit.unitId} ({unit.district})
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      <div className="relative overflow-hidden rounded-xl ring-1 ring-white/5">
        <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          {unitsWithLocation.map((unit) => (
            <Marker 
              key={unit._id} 
              position={[unit.currentLocation.latitude, unit.currentLocation.longitude]}
              icon={unit.status === "active" ? activeIcon : inactiveIcon}
            >
              <Popup>
                <div className="text-sm">
                  <strong>{unit.unitId}</strong>
                  <br />
                  {unit.district}
                  <br />
                  Dr. {unit.doctorName}
                  <br />
                  <span style={{color: unit.status === "active" ? "#10b981" : "#ef4444"}}>
                    {unit.status.toUpperCase()}
                  </span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {!loading && unitsWithLocation.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-900/70">
            <p className="rounded-xl bg-white/5 px-4 py-2 text-sm font-semibold text-slate-300 ring-1 ring-white/10">
              No unit locations yet. Deploy a unit to see it on the map.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapView;
