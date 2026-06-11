import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, Mail, Shield, LogOut, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Profile() {
  const navigate = useNavigate();
  const { userData, user, loading, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Erro ao efetuar logout:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  // Obter as iniciais do nome para o avatar
  const getInitials = (name?: string) => {
    if (!name) return "V";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name[0].toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-24 relative overflow-x-hidden">
      {/* Efeito Visual Azul/Roxo no topo */}
      <div className="absolute top-[-10dvh] left-[-10vw] w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* HEADER */}
      <header className="px-6 py-6 sticky top-0 bg-[#020617]/70 backdrop-blur-2xl z-40 border-b border-white/[0.03] flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">Meu Perfil</h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Voluntário em Campo</p>
        </div>
      </header>

      <div className="p-5 max-w-md mx-auto relative z-10 space-y-6">
        {/* AVATAR E INFO PRINCIPAL */}
        <div className="flex flex-col items-center text-center py-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white text-3xl font-black border-4 border-slate-900 shadow-xl mb-4">
            {getInitials(userData?.name || user?.displayName || user?.email || undefined)}
          </div>
          <h2 className="text-xl font-bold text-white leading-tight">
            {userData?.name || user?.displayName || "Voluntário"}
          </h2>
          <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider mt-2">
            {userData?.role || "Voluntário"}
          </span>
        </div>

        {/* DETALHES EM CARD */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Nome Completo</p>
              <p className="text-sm font-bold text-white truncate">{userData?.name || user?.displayName || "Voluntário"}</p>
            </div>
          </div>

          <div className="flex items-start gap-4 border-t border-white/[0.03] pt-4">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Endereço de E-mail</p>
              <p className="text-sm font-bold text-white truncate">{userData?.email || user?.email || "—"}</p>
            </div>
          </div>

          <div className="flex items-start gap-4 border-t border-white/[0.03] pt-4">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Função / Perfil</p>
              <p className="text-sm font-bold text-white truncate">{userData?.role || "Voluntário"}</p>
            </div>
          </div>
        </div>

        {/* BOTÃO DE LOGOUT COM COMPRIMENTO DE TOQUE DE 48PX (h-12) */}
        <button
          onClick={handleLogout}
          className="w-full h-12 bg-rose-600/10 hover:bg-rose-600/25 border border-rose-500/20 text-rose-400 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sair da Conta
        </button>
      </div>
    </div>
  );
}
