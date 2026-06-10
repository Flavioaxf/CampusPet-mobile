import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { Search, Plus, Trash2, Loader2, X, CheckCircle2, UserPlus, Mail, Phone, Shield, UserCheck, AlertTriangle, Send } from "lucide-react";
import { motion } from "motion/react";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import emailjs from '@emailjs/browser';

// --- IMPORTAÇÕES PARA CRIAR A CONTA REAL SEM DERRUBAR O GESTOR ---
import { initializeApp, getApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";

// --- INTERFACES ---
interface Volunteer {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  joinDate: string;
  createdBy?: string;
}

export function Volunteers() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Estados dos Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [volunteerToDelete, setVolunteerToDelete] = useState<string | null>(null);
  
  // Estado para o feedback de criação (Agora aceita erros do Firebase)
  const [creationFeedback, setCreationFeedback] = useState<{name: string, emailSent: boolean, error?: string} | null>(null);

  // Formulário
  const [newVolunteer, setNewVolunteer] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Tratador / Cuidador",
  });

  const fetchVolunteers = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'voluntarios'));
      const loaded = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Volunteer[];
      loaded.sort((a, b) => a.name.localeCompare(b.name));
      setVolunteers(loaded);
    } catch (error) {
      console.error("Erro ao buscar voluntários:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVolunteers();
  }, []);

  const handleSaveVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // --- LÓGICA DE SENHA INTELIGENTE ---
    const firstName = newVolunteer.name.trim().split(' ')[0];
    const cleanName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase().replace(/[^a-zA-Z]/g, '');
    const phoneNumbers = newVolunteer.phone.replace(/\D/g, '');
    const lastFourDigits = phoneNumbers.slice(-4) || Math.floor(1000 + Math.random() * 9000).toString(); 
    const tempPassword = `${cleanName}${lastFourDigits}!`;
    
    const hoje = new Date().toISOString().split('T')[0];
    const gestorLogado = auth.currentUser?.email || "Sistema";

    try {
      // 1. CRIAÇÃO DO LOGIN REAL (Usando App Secundário para proteger a sessão atual)
      const currentConfig = getApp().options;
      const secondaryApp = initializeApp(currentConfig, "SecondaryAuth");
      const secondaryAuth = getAuth(secondaryApp);
      
      await createUserWithEmailAndPassword(secondaryAuth, newVolunteer.email, tempPassword);

      // 2. GRAVAR NA TABELA DE VOLUNTÁRIOS
      await addDoc(collection(db, 'voluntarios'), {
        name: newVolunteer.name,
        email: newVolunteer.email,
        phone: newVolunteer.phone,
        role: newVolunteer.role,
        status: "Ativo",
        joinDate: hoje,
        createdBy: gestorLogado,
        mustChangePassword: true // <-- FORÇA A TROCA NO PRIMEIRO ACESSO
      });
      
      let emailEnviadoComSucesso = false;

      // 3. DISPARO DE E-MAIL
      try {
        await emailjs.send(
          'REMOVIDO', 
          'REMOVIDO', 
          {
            to_name: newVolunteer.name,
            to_email: newVolunteer.email,
            user_role: newVolunteer.role,
            user_password: tempPassword,
            user_email: newVolunteer.email
          },
          'REMOVIDO' 
        );
        emailEnviadoComSucesso = true;
      } catch (emailError) {
        console.error("Aviso: E-mail não enviado. Configure as chaves do EmailJS.", emailError);
      }
      
      setIsModalOpen(false);
      
      setCreationFeedback({
        name: newVolunteer.name,
        emailSent: emailEnviadoComSucesso
      });

      setNewVolunteer({ name: "", email: "", phone: "", role: "Tratador / Cuidador" });
      fetchVolunteers();

    } catch (error: any) {
      console.error("Erro ao salvar usuário:", error);
      let errMsg = "Ocorreu um erro ao gerar a conta no Firebase.";
      if (error.code === 'auth/email-already-in-use') {
        errMsg = "Este e-mail já está cadastrado no sistema como colaborador.";
      }
      setCreationFeedback({ name: newVolunteer.name, emailSent: false, error: errMsg });
      setIsModalOpen(false); // Fecha o formulário para exibir o erro
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!volunteerToDelete) return;
    try {
      await deleteDoc(doc(db, 'voluntarios', volunteerToDelete));
      setDeleteModalOpen(false);
      setVolunteerToDelete(null);
      fetchVolunteers();
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };

  const filteredVolunteers = volunteers.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* --- CABEÇALHO --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Equipa e Voluntários</h1>
          <p className="text-slate-400">Faça a gestão dos acessos e permissões dos colaboradores do projeto.</p>
        </div>
        <div className="flex gap-3 relative z-10">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full md:w-auto px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
          >
            <UserPlus className="w-5 h-5" /> Adicionar Colaborador
          </button>
        </div>
      </div>

      {/* --- LISTAGEM --- */}
      <GlassCard>
        <div className="p-5 border-b border-white/5 flex items-center gap-4">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input 
            type="text" 
            placeholder="Buscar por nome, cargo ou e-mail..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent border-none text-white text-sm font-medium focus:outline-none placeholder:text-slate-500"
          />
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
            <p className="text-slate-400 font-medium">A carregar equipa...</p>
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-slate-900/50 border-b border-white/5">
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Colaborador</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Cargo / Função</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Contacto</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Criado Por</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredVolunteers.map((vol) => (
                  <tr key={vol.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold uppercase shrink-0">
                          {vol.name.substring(0, 2)}
                        </div>
                        <div>
                          <p className="font-bold text-white">{vol.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">Ingressou em {vol.joinDate.split('-').reverse().join('/')}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${
                        vol.role === 'Administrador' 
                        ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' 
                        : 'bg-slate-800 border-white/5 text-slate-300'
                      }`}>
                        {vol.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1"><Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" /> <span className="truncate">{vol.email}</span></p>
                      <p className="text-xs text-slate-500 flex items-center gap-2"><Phone className="w-3.5 h-3.5 shrink-0" /> {vol.phone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border inline-block ${
                        vol.status === 'Ativo' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                      }`}>
                        {vol.status}
                      </span>
                    </td>
                    
                    <td className="px-6 py-4">
                      <p className="text-xs text-slate-400 font-mono truncate max-w-[150px]" title={vol.createdBy}>
                        {vol.createdBy || "Sistema"}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setVolunteerToDelete(vol.id); setDeleteModalOpen(true); }} className="p-2.5 bg-slate-800 hover:bg-rose-600/20 border border-white/5 hover:border-rose-500/30 rounded-lg text-slate-400 hover:text-rose-400 transition-colors relative z-10">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredVolunteers.length === 0 && (
              <div className="py-16 text-center">
                <UserCheck className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">Nenhum colaborador encontrado na base de dados.</p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* --- MODAL 1: CRIAR CONTA DE VOLUNTÁRIO --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-5 md:p-8 border-b border-white/5 flex justify-between items-center bg-slate-950/50 shrink-0">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-3">
                  <UserPlus className="w-5 h-5 md:w-6 md:h-6 text-blue-400" />
                  Criar Acesso
                </h2>
                <p className="text-xs md:text-sm text-slate-400 mt-1">Insira os dados do novo colaborador.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors shrink-0">
                <X className="w-5 h-5"/>
              </button>
            </div>
            
            <form onSubmit={handleSaveVolunteer} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 md:p-8 space-y-5 md:space-y-6 overflow-y-auto custom-scrollbar">
                
                <div className="space-y-2 relative">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome Completo</label>
                  <div className="relative group">
                    <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                    <input required type="text" value={newVolunteer.name} onChange={(e) => setNewVolunteer({...newVolunteer, name: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 focus:bg-slate-950/80 transition-all placeholder:text-slate-600" placeholder="Ex: Ana Clara Souza" />
                  </div>
                </div>

                <div className="space-y-2 relative">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">E-mail de Acesso (Login)</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                    <input required type="email" value={newVolunteer.email} onChange={(e) => setNewVolunteer({...newVolunteer, email: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 focus:bg-slate-950/80 transition-all placeholder:text-slate-600" placeholder="ana.clara@email.com" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
                  <div className="space-y-2 relative">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Telefone / WhatsApp</label>
                    <div className="relative group">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors" />
                      <input required type="text" value={newVolunteer.phone} onChange={(e) => setNewVolunteer({...newVolunteer, phone: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 focus:bg-slate-950/80 transition-all placeholder:text-slate-600" placeholder="(84) 90000-0000" />
                    </div>
                  </div>
                  
                  <div className="space-y-2 relative">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Cargo / Permissão</label>
                    <div className="relative group">
                      <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors pointer-events-none z-10" />
                      <select value={newVolunteer.role} onChange={(e) => setNewVolunteer({...newVolunteer, role: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 focus:bg-slate-950/80 transition-all cursor-pointer appearance-none relative z-0">
                        <option value="Tratador / Cuidador">Tratador / Cuidador</option>
                        <option value="Administrador">Administrador</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 md:p-6 border-t border-white/5 flex flex-col sm:flex-row justify-end gap-3 bg-slate-950/50 shrink-0">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto px-6 py-3.5 md:py-3 font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={isSubmitting} className="w-full sm:w-auto px-8 py-3.5 md:py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50">
                  {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /> A Enviar...</> : <><Send className="w-5 h-5" /> Criar Acesso</>}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* --- MODAL 2: FEEDBACK SEGURO DE CRIAÇÃO --- */}
      {creationFeedback && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col text-center p-6 md:p-8 max-h-[90vh] overflow-y-auto custom-scrollbar">
            
            {creationFeedback.error ? (
              <>
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4 border shrink-0 bg-rose-500/10 border-rose-500/20 text-rose-500">
                  <AlertTriangle className="w-8 h-8 md:w-10 md:h-10" />
                </div>
                <h2 className="text-xl md:text-2xl font-black text-white mb-2 shrink-0">Falha no Registro</h2>
                <p className="text-xs md:text-sm font-medium text-slate-400 mb-6 leading-relaxed shrink-0">
                  {creationFeedback.error}
                </p>
              </>
            ) : (
              <>
                <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4 border shrink-0 ${creationFeedback.emailSent ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'}`}>
                  {creationFeedback.emailSent ? <CheckCircle2 className="w-8 h-8 md:w-10 md:h-10" /> : <AlertTriangle className="w-8 h-8 md:w-10 md:h-10" />}
                </div>
                
                <h2 className="text-xl md:text-2xl font-black text-white mb-2 shrink-0">Conta Criada!</h2>
                
                {creationFeedback.emailSent ? (
                   <p className="text-xs md:text-sm font-medium text-slate-400 mb-6 leading-relaxed shrink-0">
                     O e-mail com as instruções de acesso foi enviado com sucesso para o colaborador. Por razões de segurança, a senha provisória não é exibida nesta tela.
                   </p>
                ) : (
                   <p className="text-xs md:text-sm font-medium text-amber-400/80 mb-6 leading-relaxed shrink-0">
                     A conta do colaborador foi guardada no sistema, no entanto, <strong>o e-mail automático falhou</strong> (verifique a configuração do EmailJS). Por normas de segurança, a credencial não pode ser exibida.
                   </p>
                )}
              </>
            )}

            <div className="flex flex-col gap-3 shrink-0">
              <button 
                onClick={() => setCreationFeedback(null)} 
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all"
              >
                Concluir e Fechar
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* --- MODAL 3: CONFIRMAÇÃO DE EXCLUSÃO --- */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 md:p-8 text-center">
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-500/20">
                <AlertTriangle className="w-8 h-8 text-rose-500" />
              </div>
              <h2 className="text-xl md:text-2xl font-black text-white mb-2">Remover Acesso?</h2>
              <p className="text-sm text-slate-400">Tem a certeza que deseja excluir o acesso deste colaborador? Ele não poderá mais aceder ao painel.</p>
            </div>
            <div className="p-5 md:p-6 border-t border-white/5 flex flex-col sm:flex-row justify-center gap-3 bg-slate-950/50">
              <button onClick={() => setDeleteModalOpen(false)} className="w-full sm:flex-1 px-6 py-3.5 md:py-3 font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">Cancelar</button>
              <button onClick={confirmDelete} className="w-full sm:flex-1 px-6 py-3.5 md:py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow-lg shadow-rose-600/20 transition-all active:scale-95 flex justify-center items-center gap-2"><Trash2 className="w-4 h-4" /> Remover</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}