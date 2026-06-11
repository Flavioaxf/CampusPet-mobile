import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Home, PawPrint, Clipboard, Bell, Loader2, User } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { onAuthStateChanged, signOut } from "firebase/auth"; // <-- Importamos o signOut
import { auth } from "../../lib/firebase";

export function Root() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  // --- GUARDIÃO DE AUTENTICAÇÃO E TEMPO DE TELA ---
  useEffect(() => {
    // 1. Vigia a sessão ativa
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/login");
      }
      setIsAuthChecking(false);
    });

    // 2. REGRA DE INATIVIDADE (Definido para 1 minuto)
    const TEMPO_LIMITE_MS = 1 * 60 * 1000; 

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // O app foi minimizado ou a tela bloqueada. Grava a hora de saída.
        localStorage.setItem("horaSaida", Date.now().toString());
      } else {
        // O app voltou para a tela do usuário. Verifica quanto tempo passou.
        const horaSaida = localStorage.getItem("horaSaida");
        if (horaSaida) {
          const tempoFora = Date.now() - parseInt(horaSaida, 10);
          
          if (tempoFora > TEMPO_LIMITE_MS) {
            // Tempo esgotado! Desconecta à força.
            signOut(auth);
            localStorage.removeItem("horaSaida");
          }
        }
      }
    };

    // Escuta as mudanças de visibilidade do sistema do celular
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      unsubscribe();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [navigate]);

  const navItems = [
    { path: "/", icon: Home, label: "Início" },
    { path: "/animals", icon: PawPrint, label: "Animais" },
    { path: "/inspection", icon: Clipboard, label: "Campo" },
    { path: "/notifications", icon: Bell, label: "Notificações" },
    { path: "/perfil", icon: User, label: "Perfil" },
  ];

  if (isAuthChecking) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#020617]">
        <div className="w-16 h-16 rounded-2xl bg-blue-600/20 flex items-center justify-center text-blue-500 mb-4 animate-pulse">
          <PawPrint className="w-8 h-8" />
        </div>
        <Loader2 className="w-6 h-6 text-slate-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen max-w-[390px] mx-auto bg-[#020617] relative">
      <main className="flex-1 overflow-y-auto pb-20 custom-scrollbar relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navegação Inferior */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-[390px] mx-auto h-20 bg-[#0a0f1c]/90 backdrop-blur-2xl border-t border-white/5 safe-area-inset-bottom z-50">
        <div className="flex items-center justify-around h-full px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-lg transition-all min-h-[48px] ${
                  isActive ? "text-blue-500" : "text-slate-600 hover:text-slate-300"
                }`}
              >
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}