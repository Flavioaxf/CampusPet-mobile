import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, List, Heart, MapPin, 
  DollarSign, Receipt, Users, CheckSquare, 
  FileText, LogOut, Menu, X, PawPrint 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth, db } from "../../lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";

// --- ESTRUTURA DO MENU DO SISTEMA ---
const menuGroups = [
  {
    title: "Visão Geral",
    items: [{ icon: LayoutDashboard, label: "Dashboard", path: "/" }]
  },
  {
    title: "Animais",
    items: [
      { icon: List, label: "Listagem", path: "/animais" },
      { icon: Heart, label: "Adoção e Follow-up", path: "/adocao" }
    ]
  },
  {
    title: "Campo",
    items: [{ icon: MapPin, label: "Mapa", path: "/mapa" }]
  },
  {
    title: "Financeiro",
    items: [
      { icon: DollarSign, label: "Doações", path: "/doacoes" },
      { icon: Receipt, label: "Despesas", path: "/despesas" }
    ]
  },
  {
    title: "Administração",
    items: [
      { icon: Users, label: "Voluntários", path: "/voluntarios" },
      { icon: CheckSquare, label: "Aprovações", path: "/aprovacoes" },
      { icon: FileText, label: "Relatórios", path: "/relatorios" }
    ]
  }
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Estado para armazenar os dados dinâmicos do utilizador logado
  const [userData, setUserData] = useState({
    name: "Carregando...",
    role: "Aguarde",
    initials: "..."
  });

  // Fecha o menu mobile automaticamente ao clicar num link
  const handleNavigate = () => setIsMobileMenuOpen(false);

  // Monitoriza quem está logado e busca os dados reais no banco
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        let userName = user.displayName || user.email?.split('@')[0] || "Usuário";
        let userRole = "Administrador";
        let initials = "CP";

        try {
          // Procura na coleção de voluntários quem tem este e-mail
          const q = query(collection(db, "voluntarios"), where("email", "==", user.email));
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            const docData = querySnapshot.docs[0].data();
            userName = docData.name;
            userRole = docData.role || "Colaborador";
          }
        } catch (error) {
          console.error("Erro ao buscar dados do usuário:", error);
        }

        // Gera as iniciais do nome (ex: Flavio Silva -> FS)
        const nameParts = userName.split(" ");
        if (nameParts.length >= 2) {
          initials = (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
        } else {
          initials = userName.substring(0, 2).toUpperCase();
        }

        setUserData({ name: userName, role: userRole, initials });
      } else {
        // Se não houver sessão ativa, expulsa para a tela de login
        navigate("/login");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  // Função para desconectar do sistema
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex font-sans text-slate-200">
      
      {/* --- SIDEBAR DESKTOP --- */}
      <aside className="hidden lg:flex flex-col w-64 fixed inset-y-0 border-r border-white/5 bg-[#0a0f1c] z-50">
        
        <div className="h-20 flex items-center px-6 border-b border-white/5 shrink-0">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]">
              <PawPrint className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-black text-white leading-tight">CampusPet</h1>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Back-Office</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-8">
          {menuGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-2">
                {group.title}
              </h3>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <li key={item.path}>
                      <Link 
                        to={item.path}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${
                          isActive 
                            ? "bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-inner" 
                            : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
                        }`}
                      >
                        <item.icon className="w-4 h-4" />
                        <span className="text-sm">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* RODAPÉ DO UTILIZADOR (Desktop) */}
        <div className="p-4 border-t border-white/5 shrink-0">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/50 border border-white/5 mb-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {userData.initials}
              </div>
              <div className="min-w-0 truncate">
                <p className="text-sm font-bold text-white leading-tight truncate">{userData.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{userData.role}</p>
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 text-sm font-bold text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" /> Terminar Sessão
          </button>
        </div>
      </aside>

      {/* --- MENU MOBILE (Drawer) --- */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100] lg:hidden"
            />
            <motion.aside 
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed inset-y-0 left-0 w-72 bg-[#0a0f1c] border-r border-white/10 z-[110] flex flex-col lg:hidden shadow-2xl"
            >
              <div className="h-20 flex items-center justify-between px-6 border-b border-white/5 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                    <PawPrint className="w-5 h-5" />
                  </div>
                  <h1 className="font-black text-white">CampusPet</h1>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:text-white bg-white/5 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-6">
                {menuGroups.map((group, idx) => (
                  <div key={idx}>
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 px-2">{group.title}</h3>
                    <ul className="space-y-1">
                      {group.items.map((item) => (
                        <li key={item.path}>
                          <Link onClick={handleNavigate} to={item.path} className={`flex items-center gap-3 px-3 py-3 rounded-xl font-medium ${location.pathname === item.path ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
                            <item.icon className="w-5 h-5" />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>

              {/* RODAPÉ DO UTILIZADOR (Mobile) */}
              <div className="p-5 border-t border-white/5 shrink-0 bg-slate-950/50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {userData.initials}
                  </div>
                  <div className="min-w-0 truncate">
                    <p className="text-sm font-bold text-white leading-tight truncate">{userData.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{userData.role}</p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold border border-rose-500/20 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sair do Sistema
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* --- ÁREA PRINCIPAL --- */}
      <main className="flex-1 flex flex-col lg:ml-64 min-w-0 h-screen overflow-hidden">
        
        <header className="h-20 flex items-center justify-between px-6 lg:px-10 border-b border-white/5 shrink-0 bg-[#020617]/80 backdrop-blur-md z-40 sticky top-0">
          
          <div className="flex items-center gap-4 lg:hidden">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2.5 bg-slate-900 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <PawPrint className="w-5 h-5 text-blue-500" />
              <span className="font-bold text-white">CampusPet</span>
            </div>
          </div>

          <div className="hidden lg:block"></div>

          <div className="flex items-center gap-4">
            <div className="px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
              <span className="text-[10px] sm:text-xs font-bold text-blue-400 uppercase tracking-widest hidden sm:inline-block">
                Modo: {userData.role.split(' ')[0]}
              </span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-10">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>

    </div>
  );
}