import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PawPrint, Mail, Lock, LogIn, Loader2, AlertTriangle, ShieldAlert, KeyRound, CheckCircle2 } from "lucide-react";
import { signInWithEmailAndPassword, updatePassword } from "firebase/auth";
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados do Fluxo de Troca de Senha Obrigatória
  const [isForcePasswordMode, setIsForcePasswordMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [volunteerDocId, setVolunteerDocId] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Tenta fazer a autenticação bruta
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Procura no banco se ele precisa resetar a senha provisória
      const q = query(collection(db, "voluntarios"), where("email", "==", user.email));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const volunteerDoc = querySnapshot.docs[0];
        const data = volunteerDoc.data();

        if (data.mustChangePassword) {
          // Intercepta e ativa o formulário de reset obrigatório
          setVolunteerDocId(volunteerDoc.id);
          setIsForcePasswordMode(true);
          setLoading(false);
          return;
        }
      }

      navigate("/");
    } catch (err: any) {
      console.error(err);
      setError("E-mail ou senha incorretos. Verifique suas credenciais institucionais.");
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
        // 1. Atualiza a senha no motor de autenticação do Firebase
        await updatePassword(user, newPassword);

        // 2. Remove a flag do Firestore para liberar futuros logins normais
        await updateDoc(doc(db, "voluntarios", volunteerDocId), {
          mustChangePassword: false
        });

        // 3. Libera o acesso para entrar no sistema
        navigate("/");
      }
    } catch (err: any) {
      console.error(err);
      setError("Falha de segurança ao redefinir. Saia e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white mb-4 shadow-[0_0_30px_rgba(37,99,235,0.3)]">
            <PawPrint className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">CampusPet</h1>
          <p className="text-slate-400 font-medium mt-1">Gestão de Animais • UERN Natal</p>
        </div>

        <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          
          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-rose-400 leading-relaxed">{error}</p>
            </div>
          )}

          {!isForcePasswordMode ? (
            // FORMULÁRIO 1: LOGIN TRADICIONAL
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">E-mail</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all placeholder:text-slate-600" placeholder="seu-email@uern.br" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Senha Provisória</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                  <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all" placeholder="••••••••" />
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full mt-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 disabled:opacity-50">
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Autenticando...</> : <><LogIn className="w-5 h-5" /> Entrar no Sistema</>}
              </button>
            </form>
          ) : (
            // FORMULÁRIO 2: INTERCEPÇÃO DE SEGURANÇA (PRIMEIRO ACESSO)
            <form onSubmit={handleForcePasswordChange} className="space-y-5">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex gap-3 text-amber-400 mb-2">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold">Primeiro Acesso Detetado</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">Por motivos de segurança, você deve substituir a sua senha provisória enviada por e-mail por uma nova senha definitiva.</p>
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
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Atualizando...</> : "Salvar e Aceder ao Painel"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}