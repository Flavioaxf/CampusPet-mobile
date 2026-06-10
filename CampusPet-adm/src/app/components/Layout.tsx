import { Outlet, Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  Dog,
  MapPin,
  DollarSign,
  Users,
  Bell,
  LogOut,
  FileBarChart,
  Heart,
  AlertCircle,
  Utensils,
  CreditCard,
  CheckCircle
} from "lucide-react";
import { useState, useEffect } from "react";

// --- IMPORTAÇÃO DA LOGO AQUI ---
import logoCampusPet from "../../assets/logo.png";

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navigation: NavGroup[] = [
  {
    title: "Visão Geral",
    items: [
      { name: "Dashboard", path: "/", icon: LayoutDashboard },
    ],
  },
  {
    title: "Animais",
    items: [
      { name: "Listagem", path: "/animais", icon: Dog },
      { name: "Adoção e Follow-up", path: "/animais?tab=adoption", icon: Heart },
    ],
  },
  {
    title: "Campo",
    items: [
      { name: "Mapa", path: "/mapa", icon: MapPin },
    ],
  },
  {
    title: "Financeiro",
    items: [
      { name: "Doações", path: "/doacoes", icon: DollarSign },
      { name: "Despesas", path: "/despesas", icon: CreditCard },
    ],
  },
  {
    title: "Administração",
    items: [
      { name: "Voluntários", path: "/voluntarios", icon: Users },
      { name: "Aprovações", path: "/aprovacoes", icon: CheckCircle },
      { name: "Relatórios", path: "/relatorios", icon: FileBarChart },
    ],
  },
];

export function Layout() {
  const [userRole] = useState<"Gestor" | "Voluntário">("Gestor");
  const [notifications] = useState(3);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.body.classList.add("dark");
  }, []);

  // Lógica inteligente para definir qual item está ativo lendo a Query String
  const checkIsActive = (path: string) => {
    const isRoot = path === "/";
    const isAnimalList = path === "/animais";
    const isAdoption = path === "/animais?tab=adoption";

    if (isRoot) return location.pathname === "/";
    if (isAdoption) return location.pathname === "/animais" && location.search.includes("tab=adoption");
    if (isAnimalList) return location.pathname === "/animais" && !location.search.includes("tab=adoption");
    
    // Para as outras rotas normais
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300">
      <aside className="fixed left-0 top-0 h-screen w-[220px] bg-slate-900/80 backdrop-blur-xl border-r border-white/10 flex flex-col">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            
            {/* --- LOGO SUBSTITUÍDA AQUI --- */}
            <div className="w-12 h-12 flex items-center justify-center">
              <img 
                src={logoCampusPet} 
                alt="Logo CampusPet" 
                className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]" 
              />
            </div>
            
            <div>
              <h1 className="text-white font-bold text-lg">CampusPet</h1>
              <p className="text-xs text-slate-400">Back-Office</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
          {navigation.map((group) => (
            <div key={group.title} className="mb-6">
              <h3 className="px-3 mb-2 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                {group.title}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = checkIsActive(item.path);
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                        isActive
                          ? "bg-white/5 text-white border-l-2 border-blue-600 -ml-[2px] pl-[14px]"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      <span className="text-sm">{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
              JD
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white truncate">João Silva</p>
              <p className="text-xs text-slate-400">{userRole}</p>
            </div>
          </div>
          <button className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      <div className="ml-[220px] min-h-screen flex flex-col">
        <header className="sticky top-0 z-10 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
          <div className="px-8 py-4 flex items-center justify-end gap-4">
            <button className="relative p-2 hover:bg-white/5 rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-slate-300" />
              {notifications > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full" />
              )}
            </button>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              userRole === "Gestor"
                ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                : "bg-slate-700/50 text-slate-300 border border-slate-600/30"
            }`}>
              {userRole}
            </div>
          </div>
        </header>

        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}