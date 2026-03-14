import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { 
  LayoutDashboard, 
  Users, 
  ClipboardList, 
  Package, 
  Home, 
  Map as MapIcon, 
  LogOut,
  Send,
  Shield,
  Stethoscope,
  User
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import LanguageSwitcher from "./LanguageSwitcher";

const Sidebar = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const role = user?.role;

  // Role-based navigation
  const allNavItems = [
    { key: "dashboard", to: "/", icon: LayoutDashboard, roles: ["admin", "mmu_staff", "user", "district_officer"] },
    { key: "patients", to: "/patients", icon: Users, roles: ["admin", "mmu_staff", "district_officer"] },
    { key: "visits", to: "/visits", icon: ClipboardList, roles: ["admin", "mmu_staff", "district_officer"] },
    { key: "inventory", to: "/inventory", icon: Package, roles: ["admin", "mmu_staff", "district_officer"] },
    { key: "units", to: "/units", icon: Home, roles: ["admin", "mmu_staff", "district_officer"] },
    { key: "requests", to: "/requests", icon: Send, roles: ["admin", "mmu_staff", "user", "district_officer"] },
    { key: "map", to: "/map", icon: MapIcon, roles: ["admin", "mmu_staff", "user", "district_officer"] }
  ];

  const navItems = allNavItems.filter((item) => item.roles.includes(role));

  const roleLabel = {
    admin: { label: "Administrator", icon: Shield, color: "text-rose-400 bg-rose-500/10" },
    mmu_staff: { label: "MMU Staff", icon: Stethoscope, color: "text-blue-400 bg-blue-500/10" },
    user: { label: "Community User", icon: User, color: "text-emerald-400 bg-emerald-500/10" },
    district_officer: { label: "District Officer", icon: Shield, color: "text-amber-400 bg-amber-500/10" }
  };

  const currentRole = roleLabel[role] || roleLabel.user;

  return (
    <aside className="fixed left-0 top-0 flex h-full w-64 flex-col bg-gradient-to-b from-slate-900 to-slate-950 shadow-2xl transition-all duration-300">
      <div className="flex flex-col items-center border-b border-white/5 p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/20">
          <Package size={28} />
        </div>
        <h1 className="mt-4 text-xl font-black tracking-tight text-white">{t("appName")}</h1>
        <div className="mt-2 flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 ring-1 ring-white/5">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          {user?.name || "User"}
        </div>
        <div className={`mt-1.5 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${currentRole.color}`}>
          <currentRole.icon size={10} />
          {currentRole.label}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
        {navItems.map((item) => (
          <NavLink
            key={item.key}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-emerald-500/10 text-emerald-400 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-500/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <item.icon size={20} className="shrink-0" />
            <span className="capitalize">{t(item.key)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/5 p-4 space-y-4">
        <div className="px-2">
          <LanguageSwitcher />
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-400 transition-colors hover:bg-rose-500/10"
        >
          <LogOut size={20} />
          <span>{t("logout")}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
