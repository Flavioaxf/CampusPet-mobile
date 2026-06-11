import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, Bell, CheckCircle2, AlertTriangle, 
  Info, Loader2, CheckCheck, Trash2, PawPrint
} from "lucide-react";
import { collection, getDocs, updateDoc, doc, deleteDoc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import { motion, AnimatePresence } from "motion/react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "sucesso" | "alerta" | "info";
  read: boolean;
  date: string;
  targetUser?: string; // Para filtrar notificações específicas do voluntário
}

export function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"todas" | "nao-lidas">("todas");

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      const userEmail = user?.email || "";

      const snap = await getDocs(collection(db, "notificacoes"));
      const loaded: Notification[] = [];
      
      snap.forEach((doc) => {
        const data = doc.data();
        // Carrega notificações globais ou específicas para o usuário logado
        if (!data.targetUser || data.targetUser === userEmail || data.targetUser === "todos") {
          loaded.push({
            id: doc.id,
            title: data.title || "Aviso do Sistema",
            message: data.message || "",
            type: data.type || "info",
            read: data.read || false,
            date: data.date || new Date().toISOString(),
          });
        }
      });

      // Ordenar pelas mais recentes
      loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setNotifications(loaded);
    } catch (error) {
      console.error("Erro ao carregar notificações:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, "notificacoes", id), { read: true });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error("Erro ao marcar como lida:", error);
    }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter(n => !n.read);
    for (const n of unread) {
      await updateDoc(doc(db, "notificacoes", n.id), { read: true });
    }
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = async (id: string) => {
    try {
      await deleteDoc(doc(db, "notificacoes", id));
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error("Erro ao excluir notificação:", error);
    }
  };

  // Filtragem
  const filteredNotifications = notifications.filter(n => filter === "todas" || !n.read);
  const unreadCount = notifications.filter(n => !n.read).length;

  // Configuração Visual dos Ícones Baseada no Tipo
  const getTypeConfig = (type: string) => {
    switch (type) {
      case "sucesso": return { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
      case "alerta": return { icon: AlertTriangle, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" };
      default: return { icon: Info, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" };
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-24 relative overflow-x-hidden">
      
      {/* Efeito de Fundo */}
      <div className="absolute top-[10dvh] right-[-20vw] w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* HEADER FIXED */}
      <header className="px-6 py-6 sticky top-0 bg-[#020617]/70 backdrop-blur-2xl z-40 border-b border-white/[0.03] flex flex-col gap-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white shadow-lg shadow-blue-900/20">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-3 h-3 bg-rose-500 border-2 border-[#020617] rounded-full"></span>
              )}
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">Caixa de Entrada</h1>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Alertas e Atualizações</p>
            </div>
          </div>
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead}
              className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <CheckCheck className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Ler Tudo</span>
            </button>
          )}
        </div>

        {/* ABAS DE FILTRO */}
        <div className="flex gap-2 bg-slate-900/50 p-1 rounded-xl border border-white/5">
          <button 
            onClick={() => setFilter("todas")}
            className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${filter === "todas" ? "bg-slate-800 text-white shadow" : "text-slate-500 hover:text-slate-300"}`}
          >
            Todas
          </button>
          <button 
            onClick={() => setFilter("nao-lidas")}
            className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-1.5 ${filter === "nao-lidas" ? "bg-slate-800 text-white shadow" : "text-slate-500 hover:text-slate-300"}`}
          >
            Não Lidas
            {unreadCount > 0 && <span className="bg-rose-500 text-white px-1.5 py-0.5 rounded text-[8px] leading-none">{unreadCount}</span>}
          </button>
        </div>
      </header>

      {/* LISTAGEM DE NOTIFICAÇÕES */}
      <div className="p-5 max-w-md mx-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
            <p className="text-xs font-medium text-slate-500">Sincronizando caixa de entrada...</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filteredNotifications.map((notif) => {
                const config = getTypeConfig(notif.type);
                const Icon = config.icon;
                
                return (
                  <motion.div 
                    key={notif.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`relative p-4 rounded-2xl border transition-all ${
                      notif.read 
                        ? "bg-slate-900/30 border-white/5 opacity-70" 
                        : "bg-slate-900/80 border-white/10 shadow-lg"
                    }`}
                  >
                    {!notif.read && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full"></div>
                    )}
                    
                    <div className="flex gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${config.bg} ${config.border} ${config.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      
                      <div className="flex-1 min-w-0 pt-0.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className={`font-bold text-sm truncate ${notif.read ? 'text-slate-300' : 'text-white'}`}>
                            {notif.title}
                          </h3>
                          <span className="text-[9px] font-mono text-slate-500 shrink-0">
                            {new Date(notif.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {notif.message}
                        </p>
                        
                        <div className="flex items-center justify-end gap-3 mt-3 pt-3 border-t border-white/5">
                          {!notif.read && (
                            <button 
                              onClick={() => markAsRead(notif.id)}
                              className="text-[10px] font-black text-blue-400 uppercase tracking-widest hover:text-blue-300 transition-colors"
                            >
                              Marcar como Lida
                            </button>
                          )}
                          <button 
                            onClick={() => deleteNotification(notif.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {filteredNotifications.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-20 bg-slate-900/30 border border-white/5 rounded-3xl"
              >
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-6 h-6 text-slate-600" />
                </div>
                <h3 className="text-white font-bold text-lg mb-1">Tudo Limpo!</h3>
                <p className="text-sm text-slate-500 max-w-[200px] mx-auto">
                  {filter === "nao-lidas" 
                    ? "Você não tem nenhuma notificação pendente de leitura." 
                    : "Sua caixa de entrada está vazia no momento."}
                </p>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}