import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  PawPrint, Mail, Lock, LogIn, Loader2, 
  AlertTriangle, ShieldAlert, KeyRound, CheckCircle2 
} from "lucide-react";
import { 
  signInWithEmailAndPassword, 
  updatePassword, 
  setPersistence, 
  browserLocalPersistence, 
  browserSessionPersistence 
} from "firebase/auth";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { motion } from "motion/react";

export function Login() {
  const navigate = useNavigate();
  
  // Estados de Autenticação Básica
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true); // <--- ESTADO DO MANTER CONECTADO
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados de Primeiro Acesso (Troca de Senha Obrigatória)
  const [isForcePasswordMode, setIsForcePasswordMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [volunteerDocId, setVolunteerDocId] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 0. Define o comportamento da Sessão (Lembrar ou não lembrar)
      const persistenceType = rememberMe ? browserLocalPersistence : browserSessionPersistence;
      await setPersistence(auth, persistenceType);

      // 1. Tenta fazer o login no Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // 2. Procura a ficha do voluntário no Firestore
      const q = query(collection(db, "voluntarios"), where("email", "==", user.email?.toLowerCase().trim()));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const volunteerDoc = querySnapshot.docs[0];
        const data = volunteerDoc.data();

        // Se a conta for nova e exigir troca de senha
        if (data.mustChangePassword) {
          setVolunteerDocId(volunteerDoc.id);
          setIsForcePasswordMode(true);
          setLoading(false);
          return;
        }
      } else {
        // Se por algum motivo o Auth existe mas não tem registo na base de dados
        setError("Perfil de voluntário não encontrado na base de dados.");
        setLoading(false);
        return;
      }

      // Se tudo estiver certo e não for primeiro acesso, entra no app
      navigate("/");
    } catch (err: any) {
      console.error("Erro no login:", err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError("E-mail ou senha incorretos.");
      } else if (err.code === 'auth/too-many-requests') {
        setError("Muitas tentativas falhadas. Tente novamente mais tarde.");
      } else {
        setError("Ocorreu um erro ao tentar entrar. Verifique a sua ligação.");
      }
      setLoading(false);
    }
  };

  const handleForcePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError("A nova senha deve possuir no mínimo 6 caracteres.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("As senhas digitadas não coincidem.");
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;
      if (user && volunteerDocId) {
        // 1. Atualiza a senha no Firebase Auth
        await updatePassword(user, newPassword);
        
        // 2. Remove a flag de "Primeiro Acesso" no Firestore
        await updateDoc(doc(db, "voluntarios", volunteerDocId), {
          mustChangePassword: false
        });
        
        // 3. Entra na aplicação
        navigate("/");
      }
    } catch (err: any) {
      console.error("Erro ao alterar senha:", err);
      if (err.code === 'auth/requires-recent-login') {
        setError("Por segurança, saia da aplicação e faça login novamente com a senha provisória antes de alterar.");
      } else {
        setError("Falha ao redefinir a senha. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Efeitos de Luz de Fundo */}
      <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-72 h-72 bg-emerald-600/10 rounded-full blur-[100px] pointer-events-none z-0"></div>

      <div className="w-full max-w-[390px] z-10 relative">
        
        {/* LOGO E BOAS-VINDAS */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center mb-10"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white mb-4 shadow-[0_0_30px_rgba(37,99,235,0.3)] relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10"></div>
            <PawPrint className="w-8 h-8 relative z-10" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">CampusPet</h1>
          <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest mt-1.5">App do Cuidador</p>
        </motion.div>

        {/* CARTÃO DE LOGIN */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none z-0"></div>

          {error && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 relative z-10">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-rose-400 leading-relaxed">{error}</p>
            </motion.div>
          )}

          {!isForcePasswordMode ? (
            // --- FORMULÁRIO DE LOGIN NORMAL ---
            <form onSubmit={handleLogin} className="space-y-4 relative z-10">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">E-mail Institucional</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                  <input 
                    required type="email" value={email} onChange={(e) => setEmail(e.target.value)} 
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm outline-none focus:border-blue-500 transition-all placeholder:text-slate-600" 
                    placeholder="nome@uern.br" 
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Senha de Acesso</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                  <input 
                    required type="password" value={password} onChange={(e) => setPassword(e.target.value)} 
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm outline-none focus:border-blue-500 transition-all placeholder:text-slate-600" 
                    placeholder="••••••••" 
                  />
                </div>
              </div>

              {/* CHECKBOX: MANTER CONECTADO */}
              <label className="flex items-center gap-2 cursor-pointer group w-fit mt-1 select-none">
                <div className="relative flex items-center justify-center">
                  <input 
                    type="checkbox" 
                    checked={rememberMe} 
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="appearance-none w-4 h-4 border border-white/20 rounded bg-slate-950/50 checked:bg-blue-600 checked:border-blue-500 transition-colors cursor-pointer"
                  />
                  {rememberMe && <CheckCircle2 className="absolute w-3 h-3 text-white pointer-events-none" />}
                </div>
                <span className="text-xs text-slate-400 font-medium group-hover:text-white transition-colors">Manter-me conectado</span>
              </label>

              <button 
                type="submit" disabled={loading} 
                className="w-full mt-4 py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.2)] transition-all active:scale-95 text-sm"
              >
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Conectando...</> : <><LogIn className="w-5 h-5" /> Entrar no Campo</>}
              </button>
            </form>
          ) : (
            // --- FORMULÁRIO DE TROCA DE SENHA OBRIGATÓRIA ---
            <form onSubmit={handleForcePasswordChange} className="space-y-4 relative z-10">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 text-amber-400 mb-2">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-black">Primeiro Acesso</h4>
                  <p className="text-[11px] text-amber-400/80 mt-1 leading-relaxed font-medium">Por segurança, substitua a senha provisória que recebeu por e-mail por uma definitiva.</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nova Senha Definitiva</label>
                <div className="relative group">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-500 transition-colors" />
                  <input 
                    required type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} 
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm outline-none focus:border-emerald-500 transition-all placeholder:text-slate-600" 
                    placeholder="Mínimo 6 caracteres" 
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Confirmar Nova Senha</label>
                <div className="relative group">
                  <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-500 transition-colors" />
                  <input 
                    required type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} 
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white text-sm outline-none focus:border-emerald-500 transition-all placeholder:text-slate-600" 
                    placeholder="Repita a senha" 
                  />
                </div>
              </div>

              <button 
                type="submit" disabled={loading} 
                className="w-full mt-4 py-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.2)] transition-all active:scale-95 text-sm"
              >
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Guardando...</> : "Guardar e Iniciar"}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}