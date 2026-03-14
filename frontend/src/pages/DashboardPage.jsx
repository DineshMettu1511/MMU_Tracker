import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { 
  Users, 
  ClipboardList, 
  Package, 
  Home, 
  Map as MapIcon,
  ArrowRight,
  Send,
  ShieldCheck,
  Stethoscope,
  Bell
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const allCards = [
  { key: "patients", to: "/patients", icon: Users, gradient: "from-blue-500 to-blue-600", light: "bg-blue-500/10 text-blue-400", roles: ["admin", "mmu_staff", "district_officer"] },
  { key: "visits", to: "/visits", icon: ClipboardList, gradient: "from-emerald-500 to-emerald-600", light: "bg-emerald-500/10 text-emerald-400", roles: ["admin", "mmu_staff", "district_officer"] },
  { key: "inventory", to: "/inventory", icon: Package, gradient: "from-amber-500 to-amber-600", light: "bg-amber-500/10 text-amber-400", roles: ["admin", "mmu_staff", "district_officer"] },
  { key: "units", to: "/units", icon: Home, gradient: "from-purple-500 to-purple-600", light: "bg-purple-500/10 text-purple-400", roles: ["admin", "mmu_staff", "district_officer"] },
  { key: "requests", to: "/requests", icon: Send, gradient: "from-cyan-500 to-cyan-600", light: "bg-cyan-500/10 text-cyan-400", roles: ["admin", "mmu_staff", "user", "district_officer"] },
  { key: "map", to: "/map", icon: MapIcon, gradient: "from-rose-500 to-rose-600", light: "bg-rose-500/10 text-rose-400", roles: ["admin", "mmu_staff", "user", "district_officer"] }
];

const DashboardPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const role = user?.role || "user";

  const visibleCards = allCards.filter((item) => item.roles.includes(role));

  const roleInfo = {
    admin: { label: "Administrator", icon: ShieldCheck, desc: "You have full access to manage units, inventory, and requests." },
    mmu_staff: { label: "MMU Staff", icon: Stethoscope, desc: "Manage patients, visits, and deploy assigned units." },
    user: { label: "Community User", icon: Bell, desc: "Submit MMU requests and track deployment status." }
  };

  const info = roleInfo[role] || roleInfo.user;

  return (
    <div className="space-y-8">
      {/* Role banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-500/10 to-blue-500/10 p-6 ring-1 ring-white/5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
            <info.icon size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{info.label} Dashboard</h3>
            <p className="text-sm text-slate-400">{info.desc}</p>
          </div>
        </div>
      </div>

      {/* Cards grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleCards.map((item) => (
          <Link 
            key={item.key} 
            to={item.to} 
            className="group relative overflow-hidden rounded-2xl bg-white/5 p-7 ring-1 ring-white/5 transition-all duration-300 hover:bg-white/[0.07] hover:ring-white/10 hover:-translate-y-1 hover:shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.light} transition-all duration-300`}>
                <item.icon size={24} />
              </div>
              <div className="rounded-full bg-white/5 p-2 text-slate-500 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:text-white">
                 <ArrowRight size={16} />
              </div>
            </div>
            
            <div className="mt-6">
              <h3 className="text-lg font-bold text-white capitalize">{t(item.key)}</h3>
              <p className="mt-1.5 text-sm font-medium text-slate-500">
                {t(`manage_${item.key}`)}
              </p>
            </div>

            <div className={`absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-gradient-to-br ${item.gradient} opacity-5 transition-transform duration-500 group-hover:scale-[3]`} />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
