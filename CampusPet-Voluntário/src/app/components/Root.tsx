import { Outlet, useLocation, useNavigate } from "react-router-dom"; // <-- Correção aqui
import { Home, PawPrint, Clipboard, Bell } from "lucide-react";

export function Root() {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: "/", icon: Home, label: "Início" },
    { path: "/animals", icon: PawPrint, label: "Animais" },
    { path: "/inspection", icon: Clipboard, label: "Campo" },
    { path: "/notifications", icon: Bell, label: "Notificações" },
  ];

  return (
    <div className="flex flex-col h-screen max-w-[390px] mx-auto bg-slate-950 dark:bg-slate-950 bg-white">
      <main className="flex-1 overflow-y-auto pb-20 custom-scrollbar">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-[390px] mx-auto h-20 bg-slate-900/80 dark:bg-slate-900/80 bg-white/80 backdrop-blur-xl border-t border-white/10 dark:border-white/10 border-slate-200 safe-area-inset-bottom">
        <div className="flex items-center justify-around h-full px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-lg transition-colors min-h-[48px] ${
                  isActive
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300"
                }`}
              >
                <Icon size={24} />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}