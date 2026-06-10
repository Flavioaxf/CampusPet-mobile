import { useNavigate } from "react-router";
import { ClipboardList, AlertCircle, PawPrint, DollarSign, Bell, Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function Home() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const hasPending = true;

  const quickActions = [
    { icon: ClipboardList, label: "Registrar Vistoria", path: "/inspection", color: "bg-blue-600/20 text-blue-400" },
    { icon: AlertCircle, label: "Reportar Ocorrência", path: "/report", color: "bg-rose-600/20 text-rose-400" },
    { icon: PawPrint, label: "Cadastrar Animal", path: "/animals/register", color: "bg-emerald-600/20 text-emerald-400" },
    { icon: DollarSign, label: "Registrar Doação", path: "/", color: "bg-amber-600/20 text-amber-400" },
  ];

  const pending = [
    { type: "Cadastro de Animal", animal: "Rex", time: "2h atrás" },
    { type: "Atualização de Status", animal: "Luna", time: "5h atrás" },
    { type: "Registro de Vacina", animal: "Thor", time: "1d atrás" },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 pt-6 px-4 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl text-slate-900 dark:text-white mb-1">Olá, Maria 👋</h1>
          <span className="inline-block px-3 py-1 bg-blue-600/20 border border-blue-600/30 rounded-full text-xs text-blue-600 dark:text-blue-400">
            Voluntário
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-3 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          >
            {theme === "dark" ? (
              <Sun size={20} className="text-slate-600 dark:text-slate-300" />
            ) : (
              <Moon size={20} className="text-slate-600 dark:text-slate-300" />
            )}
          </button>
          <button
            onClick={() => navigate("/notifications")}
            className="relative p-3 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          >
            <Bell size={20} className="text-slate-600 dark:text-slate-300" />
            {hasPending && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center text-[10px] text-slate-950 font-bold">
                3
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="mb-8">
        <h2 className="text-lg text-slate-900 dark:text-white mb-4">Ações Rápidas</h2>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={() => navigate(action.path)}
                className="h-32 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-all flex flex-col items-center justify-center gap-3 active:scale-95"
              >
                <div className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center`}>
                  <Icon size={24} />
                </div>
                <span className="text-sm text-slate-900 dark:text-white text-center px-2">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pending Items */}
      <div>
        <h2 className="text-lg text-slate-900 dark:text-white mb-4">Minhas Pendências</h2>
        <div className="space-y-3">
          {pending.map((item, index) => (
            <div
              key={index}
              className="p-4 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm text-slate-900 dark:text-white mb-1">{item.type}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Animal: {item.animal}</p>
                </div>
                <span className="px-2 py-1 bg-amber-400/20 border border-amber-400/30 rounded-full text-xs text-amber-600 dark:text-amber-400 whitespace-nowrap">
                  Aguardando aprovação
                </span>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500">{item.time}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
