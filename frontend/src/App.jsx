import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "./context/AuthContext";
import useOffline from "./hooks/useOffline";
import { queueSize } from "./services/offlineQueue";
import { startSyncWorker, stopSyncWorker, syncQueue } from "./services/syncService";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import Sidebar from "./components/Sidebar";

const PatientsPage = lazy(() => import("./pages/PatientsPage"));
const VisitsPage = lazy(() => import("./pages/VisitsPage"));
const InventoryPage = lazy(() => import("./pages/InventoryPage"));
const UnitsPage = lazy(() => import("./pages/UnitsPage"));
const MapPage = lazy(() => import("./pages/MapPage"));
const RequestsPage = lazy(() => import("./pages/RequestsPage"));

const AppLayout = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { isOffline } = useOffline();
  const [pending, setPending] = useState(0);

  const refreshQueueCount = async () => {
    const count = await queueSize();
    setPending(count);
  };

  useEffect(() => {
    refreshQueueCount();
    startSyncWorker(async () => {
      await refreshQueueCount();
    });
    return () => {
      stopSyncWorker();
    };
  }, []);

  const onManualSync = async () => {
    await syncQueue();
    await refreshQueueCount();
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      
      <main className="ml-64 flex-1 p-8">
        <header className="mb-8 flex items-center justify-between gap-4 rounded-2xl bg-white/5 p-6 ring-1 ring-white/5 backdrop-blur-sm">
          <div>
            <h2 className="text-2xl font-bold text-white">
               {t("welcomeBack")}, {user?.name || "User"}
            </h2>
            <p className="text-slate-400 text-sm">{t("checkStatus")}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ring-1 ${
              isOffline 
                ? "bg-amber-500/10 text-amber-400 ring-amber-500/20" 
                : "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20"
            }`}>
              <div className={`h-2 w-2 rounded-full ${isOffline ? "bg-amber-500" : "bg-emerald-500"} animate-pulse`} />
              {isOffline ? t("offline") : t("online")}
            </div>
            
            <div className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs font-bold text-slate-300 ring-1 ring-white/5">
              <span className="text-slate-500">{t("pendingQueue")}:</span>
              <span>{pending}</span>
            </div>

            <button 
              className="flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-95"
              onClick={onManualSync}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {t("syncNow")}
            </button>
          </div>
        </header>

        <section className="animate-fade-in">
          <Suspense fallback={
            <div className="flex h-64 items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-500" />
            </div>
          }>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/patients" element={<PatientsPage />} />
              <Route path="/visits" element={<VisitsPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/units" element={<UnitsPage />} />
              <Route path="/requests" element={<RequestsPage />} />
              <Route path="/map" element={<MapPage />} />
            </Routes>
          </Suspense>
        </section>
      </main>
    </div>
  );
};

const App = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
    </Routes>
  );
};

export default App;
