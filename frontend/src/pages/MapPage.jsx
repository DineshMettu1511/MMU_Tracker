import { lazy, Suspense } from "react";
import { Map as MapIcon } from "lucide-react";

const MapView = lazy(() => import("../components/MapView"));

const MapPage = () => {
  return (
    <div className="flex flex-col h-[calc(100vh-200px)]">
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
          <MapIcon size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Unit Tracking Map</h2>
          <p className="text-sm text-slate-400">Live locations and route history of all deployed MMUs.</p>
        </div>
      </div>

      <div className="flex-1 rounded-2xl bg-white/5 ring-1 ring-white/5 overflow-hidden relative">
        <Suspense fallback={
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
             <div className="flex flex-col items-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-500" />
                <p className="font-medium text-slate-400">Initializing Map Engine...</p>
             </div>
          </div>
        }>
          <MapView />
        </Suspense>
      </div>
    </div>
  );
};

export default MapPage;
