import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PawPrint, Mail, Lock, LogIn, Loader2, AlertTriangle, ShieldAlert, KeyRound, CheckCircle2, Send } from "lucide-react";
import { signInWithEmailAndPassword, updatePassword, signOut, sendPasswordResetEmail } from "firebase/auth";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { motion } from "motion/react";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados de Recuperação de Senha
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  // Estados de Primeiro Acesso
  const [isForcePasswordMode, setIsForcePasswordMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [volunteerDocId, setVolunteerDocId] = useState<string | null>(null);

  // --- GERADOR DE BACKGROUND PROFISSIONAL (Puro Código) ---
  const [backgroundPaws] = useState(() => 
    Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      size: Math.floor(Math.random() * 30) + 15,
      left: `${Math.random() * 100}%`,
      duration: Math.random() * 25 + 20,
      delay: Math.random() * -30,
      opacity: Math.random() * 0.05 + 0.02
    }))
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const q = query(collection(db, "voluntarios"), where("email", "==", user.email?.toLowerCase().trim()));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const volunteerDoc = querySnapshot.docs[0];
        const data = volunteerDoc.data();

        if (data.role === "Tratador / Cuidador") {
          await signOut(auth);
          setError("Acesso negado. Este painel é exclusivo para Gestão. Por favor, utilize a aplicação mobile.");
          setLoading(false);
          return;
        }

        if (data.mustChangePassword) {
          setVolunteerDocId(volunteerDoc.id);
          setIsForcePasswordMode(true);
          setLoading(false);
          return;
        }
      }

      navigate("/");
    } catch (err: any) {
      console.error(err);
      setError("E-mail ou senha incorretos. Verifique as suas credenciais institucionais.");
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
        await updatePassword(user, newPassword);
        await updateDoc(doc(db, "voluntarios", volunteerDocId), {
          mustChangePassword: false
        });
        navigate("/");
      }
    } catch (err: any) {
      console.error(err);
      setError("Falha de segurança ao redefinir. Saia e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // --- FUNÇÃO PARA RECUPERAÇÃO DE SENHA ---
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Por favor, introduza o seu e-mail administrativo para recuperar a senha.");
      return;
    }

    setLoading(true);
    setError(null);
    setResetMessage(null);

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetMessage(`Um link de recuperação foi enviado para ${email}. Verifique a sua caixa de entrada e spam.`);
    } catch (err: any) {
      console.error("Erro na recuperação:", err);
      if (err.code === 'auth/user-not-found') {
        setError("Não encontrámos nenhuma conta associada a este e-mail.");
      } else if (err.code === 'auth/invalid-email') {
        setError("O formato do e-mail é inválido.");
      } else {
        setError("Ocorreu um erro ao enviar o e-mail. Tente mais tarde.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* --- ANIMAÇÃO DE FUNDO VETORIAL --- */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {backgroundPaws.map((paw) => (
          <motion.div
            key={paw.id}
            className="absolute bottom-[-100px] text-blue-300"
            style={{ left: paw.left, opacity: paw.opacity }}
            animate={{
              y: ["0vh", "-120vh"],
              rotate: [0, 180]
            }}
            transition={{
              duration: paw.duration,
              repeat: Infinity,
              ease: "linear",
              delay: paw.delay
            }}
          >
            <PawPrint size={paw.size} />
          </motion.div>
        ))}
      </div>

      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      <div className="w-full max-w-md z-10 relative">
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white mb-4 shadow-[0_0_30px_rgba(37,99,235,0.3)] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/20"></div>
            <PawPrint className="w-8 h-8 relative z-10" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">CampusPet</h1>
          <p className="text-slate-400 font-medium mt-1">Gestão de Animais • UERN Natal</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none z-0"></div>

          {error && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 relative z-10">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-rose-400 leading-relaxed">{error}</p>
            </motion.div>
          )}

          {resetMessage && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-3 relative z-10">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-emerald-300 leading-relaxed">{resetMessage}</p>
            </motion.div>
          )}

          {isForgotPasswordMode ? (
            <form onSubmit={handleForgotPassword} className="space-y-5 relative z-10">
              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-3 text-blue-400 mb-2">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-black">Recuperação de Acesso</h4>
                  <p className="text-[11px] text-blue-400/80 mt-1 leading-relaxed font-medium">Insira o seu e-mail administrativo abaixo para receber o link seguro de redefinição de senha.</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">E-mail Administrativo</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all placeholder:text-slate-600" placeholder="gestor@uern.br" />
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <button type="submit" disabled={loading} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.2)] transition-all active:scale-95 disabled:opacity-50">
                  {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Enviando...</> : <><Send className="w-5 h-5" /> Enviar Link de Recuperação</>}
                </button>
                <button type="button" onClick={() => { setIsForgotPasswordMode(false); setError(null); setResetMessage(null); }} className="w-full py-3 bg-transparent text-slate-400 hover:text-white font-bold rounded-xl transition-all text-sm">
                  Voltar ao Login
                </button>
              </div>
            </form>
          ) : !isForcePasswordMode ? (
            <form onSubmit={handleLogin} className="space-y-5 relative z-10">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">E-mail Administrativo</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all placeholder:text-slate-600" placeholder="gestor@uern.br" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Senha</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                  <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all" placeholder="••••••••" />
                </div>
              </div>

              <div className="flex justify-end mt-1">
                <button type="button" onClick={() => { setIsForgotPasswordMode(true); setError(null); }} className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors">
                  Esqueceu a senha?
                </button>
              </div>

              <button type="submit" disabled={loading} className="w-full mt-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.2)] transition-all active:scale-95 disabled:opacity-50">
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Autenticando...</> : <><LogIn className="w-5 h-5" /> Entrar no Sistema</>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleForcePasswordChange} className="space-y-5 relative z-10">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex gap-3 text-amber-400 mb-2">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold">Primeiro Acesso Detetado</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">Por normas de segurança, deve substituir a sua senha provisória por uma nova senha definitiva.</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Nova Senha Definitiva</label>
                <div className="relative group">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  <input required type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-emerald-500 transition-all" placeholder="Mínimo 6 dígitos" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Confirmar Nova Senha</label>
                <div className="relative group">
                  <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  <input required type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-emerald-500 transition-all" placeholder="Repita a senha" />
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full mt-2 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 disabled:opacity-50">
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Atualizando...</> : "Salvar e Aceder"}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}