import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { Search, Plus, Trash2, Loader2, X, CheckCircle2, UserPlus, Mail, Phone, Shield, UserCheck, AlertTriangle, Send, ShieldCheck, Check } from "lucide-react";
import { motion } from "motion/react";
import { collection, getDocs, addDoc, deleteDoc, doc, query, where, updateDoc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import emailjs from '@emailjs/browser';
import { initializeApp, getApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";

interface Volunteer {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  joinDate: string;
  createdBy?: string;
  permissions?: string[]; // <-- Propriedade de permissões granulares
}

// Lista de todos os módulos que o sistema possui
const AVAILABLE_MODULES = [
  { id: 'dashboard', label: 'Visão Geral (Dashboard)' },
  { id: 'animais', label: 'Gestão de Animais e Adoções' },
  { id: 'mapa', label: 'Mapa de Campo' },
  { id: 'financeiro', label: 'Módulo Financeiro (Doações e Despesas)' },
  { id: 'equipa', label: 'Equipa e Voluntários' },
  { id: 'relatorios', label: 'Aprovações e Relatórios' }
];

export function Volunteers() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // --- CONTROLO DE ACESSO ---
  const [currentUserRole, setCurrentUserRole] = useState<string>("Carregando");
  const [gestorLogado, setGestorLogado] = useState<string>("Sistema");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [volunteerToDelete, setVolunteerToDelete] = useState<string | null>(null);
  
  // Modal de Permissões (Exclusivo Master)
  const [permissionsModalOpen, setPermissionsModalOpen] = useState(false);
  const [editingVolunteer, setEditingVolunteer] = useState<{id: string, name: string, permissions: string[]} | null>(null);

  const [creationFeedback, setCreationFeedback] = useState<{name: string, emailSent: boolean, error?: string} | null>(null);

  const [newVolunteer, setNewVolunteer] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Tratador / Cuidador", 
  });

  const fetchVolunteersAndUserRole = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      let role = "Administrador";

      if (user && user.email) {
        setGestorLogado(user.email);
        const cleanEmail = user.email.toLowerCase().trim();
        const q = query(collection(db, "voluntarios"), where("email", "==", cleanEmail));
        const snap = await getDocs(q);
        if (!snap.empty) {
          role = snap.docs[0].data().role;
        }
      }
      setCurrentUserRole(role);

      const snapList = await getDocs(collection(db, 'voluntarios'));
      const loaded = snapList.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Volunteer[];
      loaded.sort((a, b) => a.name.localeCompare(b.name));
      setVolunteers(loaded);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVolunteersAndUserRole();
  }, []);

  const handleSaveVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Proteção: Tanto Gestor Principal como Administrador podem criar
    if (!["Gestor Principal", "Administrador"].includes(currentUserRole)) return; 

    setIsSubmitting(true);
    const firstName = newVolunteer.name.trim().split(' ')[0];
    const cleanName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase().replace(/[^a-zA-Z]/g, '');
    const phoneNumbers = newVolunteer.phone.replace(/\D/g, '');
    const lastFourDigits = phoneNumbers.slice(-4) || Math.floor(1000 + Math.random() * 9000).toString(); 
    const tempPassword = `${cleanName}${lastFourDigits}!`;
    const hoje = new Date().toISOString().split('T')[0];

    // Permissões padrão baseadas no cargo
    const defaultPermissions = newVolunteer.role === "Tratador / Cuidador" 
      ? ['mapa'] 
      : ['dashboard', 'animais', 'mapa', 'financeiro', 'equipa', 'relatorios'];

    try {
      const currentConfig = getApp().options;
      const secondaryApp = initializeApp(currentConfig, "SecondaryAuth");
      const secondaryAuth = getAuth(secondaryApp);
      await createUserWithEmailAndPassword(secondaryAuth, newVolunteer.email, tempPassword);

      await addDoc(collection(db, 'voluntarios'), {
        name: newVolunteer.name,
        email: newVolunteer.email.toLowerCase().trim(),
        phone: newVolunteer.phone,
        role: newVolunteer.role,
        status: "Ativo",
        joinDate: hoje,
        createdBy: gestorLogado,
        mustChangePassword: true,
        permissions: defaultPermissions // Guarda as permissões por defeito
      });
      
      let emailEnviadoComSucesso = false;
      try {
        await emailjs.send('REMOVIDO', 'REMOVIDO', {
          to_name: newVolunteer.name, to_email: newVolunteer.email, user_role: newVolunteer.role, user_password: tempPassword, user_email: newVolunteer.email
        }, 'REMOVIDO');
        emailEnviadoComSucesso = true;
      } catch (emailError) {
        console.error("Erro no EmailJS:", emailError);
      }
      
      setIsModalOpen(false);
      setCreationFeedback({ name: newVolunteer.name, emailSent: emailEnviadoComSucesso });
      setNewVolunteer({ name: "", email: "", phone: "", role: "Tratador / Cuidador" });
      fetchVolunteersAndUserRole();
    } catch (error: any) {
      let errMsg = "Ocorreu um erro ao gerar a conta no Firebase.";
      if (error.code === 'auth/email-already-in-use') errMsg = "Este e-mail já está cadastrado no sistema.";
      setCreationFeedback({ name: newVolunteer.name, emailSent: false, error: errMsg });
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!volunteerToDelete || !["Gestor Principal", "Administrador"].includes(currentUserRole)) return;
    try {
      await deleteDoc(doc(db, 'voluntarios', volunteerToDelete));
      setDeleteModalOpen(false);
      setVolunteerToDelete(null);
      fetchVolunteersAndUserRole();
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };

  const handleSavePermissions = async () => {
    if (!editingVolunteer) return;
    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, 'voluntarios', editingVolunteer.id), {
        permissions: editingVolunteer.permissions,
        updatedBy: gestorLogado
      });
      setPermissionsModalOpen(false);
      setEditingVolunteer(null);
      fetchVolunteersAndUserRole();
    } catch (error) {
      console.error("Erro ao atualizar permissões:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePermission = (moduleId: string) => {
    if (!editingVolunteer) return;
    const hasPerm = editingVolunteer.permissions.includes(moduleId);
    const newPerms = hasPerm 
      ? editingVolunteer.permissions.filter(p => p !== moduleId) 
      : [...editingVolunteer.permissions, moduleId];
    
    setEditingVolunteer({ ...editingVolunteer, permissions: newPerms });
  };

  const filteredVolunteers = volunteers.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Equipa e Voluntários</h1>
          <p className="text-slate-400">Visão geral dos colaboradores e administradores da plataforma.</p>
        </div>
        
        {/* TANTO GESTOR PRINCIPAL COMO ADMINISTRADOR PODEM CRIAR */}
        {["Gestor Principal", "Administrador"].includes(currentUserRole) && (
          <button onClick={() => setIsModalOpen(true)} className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-2 shadow-lg active:scale-95 transition-all">
            <UserPlus className="w-5 h-5" /> Criar Acesso
          </button>
        )}
      </div>

      <GlassCard>
        <div className="p-5 border-b border-white/5 flex items-center gap-4">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input type="text" placeholder="Buscar por nome, cargo ou e-mail..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-transparent border-none text-white text-sm focus:outline-none placeholder:text-slate-500" />
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" /></div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-slate-900/50 border-b border-white/5">
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Colaborador</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Cargo</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Contacto</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Criado Por</th>
                  {["Gestor Principal", "Administrador"].includes(currentUserRole) && <th className="px-6 py-4 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Ações</th>}
                </tr>
              </thead>
              <tbody>
                {filteredVolunteers.map((vol) => (
                  <tr key={vol.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold uppercase shrink-0">{vol.name.substring(0, 2)}</div>
                        <div>
                          <p className="font-bold text-white">{vol.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">Ingressou em {vol.joinDate.split('-').reverse().join('/')}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${
                        vol.role === 'Gestor Principal' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                        vol.role === 'Administrador' ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' : 
                        'bg-slate-800 border-white/5 text-slate-300'
                      }`}>{vol.role}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-1"><Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" /> {vol.email}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-2"><Phone className="w-3.5 h-3.5 shrink-0" /> {vol.phone}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 font-mono truncate max-w-[150px]">{vol.createdBy || "Sistema"}</td>
                    
                    {/* AÇÕES DE CRUD E PERMISSÕES */}
                    {["Gestor Principal", "Administrador"].includes(currentUserRole) && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          
                          {/* ESCUDO: EXCLUSIVO DO GESTOR PRINCIPAL (E NÃO PODE ALTERAR A SI MESMO) */}
                          {currentUserRole === "Gestor Principal" && vol.email !== gestorLogado && (
                            <button 
                              onClick={() => {
                                setEditingVolunteer({ id: vol.id, name: vol.name, permissions: vol.permissions || [] });
                                setPermissionsModalOpen(true);
                              }} 
                              className="p-2.5 bg-slate-800 hover:bg-blue-600/20 text-slate-400 hover:text-blue-400 rounded-lg transition-colors"
                              title="Gerir Acessos da Plataforma"
                            >
                              <ShieldCheck className="w-4 h-4" />
                            </button>
                          )}

                          {/* LIXEIRA: Admins deletam Cuidadores. Gestor Principal deleta todos (menos a si mesmo) */}
                          {vol.email !== gestorLogado && (currentUserRole === "Gestor Principal" || (currentUserRole === "Administrador" && vol.role === "Tratador / Cuidador")) && (
                            <button onClick={() => { setVolunteerToDelete(vol.id); setDeleteModalOpen(true); }} className="p-2.5 bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 rounded-lg transition-colors" title="Remover Utilizador">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* --- MODAL 1: CRIAR CONTA --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 md:p-8 border-b border-white/5 flex justify-between items-center bg-slate-950/50 shrink-0">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-3"><UserPlus className="w-5 h-5 text-blue-400" /> Criar Acesso Real</h2>
                <p className="text-xs text-slate-400 mt-1">Sincroniza o login para o Back-Office ou App de Campo.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
            </div>
            <form onSubmit={handleSaveVolunteer} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 md:p-8 space-y-5 overflow-y-auto custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome Completo</label>
                  <input required type="text" value={newVolunteer.name} onChange={(e) => setNewVolunteer({...newVolunteer, name: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500" placeholder="Ex: Francisco de Assis" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">E-mail (Login)</label>
                  <input required type="email" value={newVolunteer.email} onChange={(e) => setNewVolunteer({...newVolunteer, email: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500" placeholder="nome@uern.br" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Telefone</label>
                    <input required type="text" value={newVolunteer.phone} onChange={(e) => setNewVolunteer({...newVolunteer, phone: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500" placeholder="(84) 99999-0000" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Nível de Permissão</label>
                    <select value={newVolunteer.role} onChange={(e) => setNewVolunteer({...newVolunteer, role: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3.5 text-white outline-none focus:border-blue-500 cursor-pointer">
                      <option value="Tratador / Cuidador">Tratador / Cuidador (Apenas App)</option>
                      <option value="Administrador">Administrador</option>
                      {currentUserRole === "Gestor Principal" && <option value="Gestor Principal">Gestor Principal</option>}
                    </select>
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-white/5 flex flex-col sm:flex-row justify-end gap-3 bg-slate-950/50 shrink-0">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 font-bold text-slate-400 bg-transparent">Cancelar</button>
                <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2">
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />} Sincronizar
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* --- MODAL 2: PERMISSÕES GRANULARES (EXCLUSIVO MASTER) --- */}
      {permissionsModalOpen && editingVolunteer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center bg-slate-950/50">
              <div>
                <h2 className="text-xl font-black text-white flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-blue-400" /> Permissões</h2>
                <p className="text-xs text-slate-400 mt-1">Acessos de <span className="text-white font-bold">{editingVolunteer.name}</span></p>
              </div>
              <button onClick={() => setPermissionsModalOpen(false)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"><X className="w-5 h-5"/></button>
            </div>
            
            <div className="p-6 md:p-8 space-y-3 bg-slate-900">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Módulos Liberados</p>
              {AVAILABLE_MODULES.map(mod => (
                <label key={mod.id} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${editingVolunteer.permissions.includes(mod.id) ? 'bg-blue-600/10 border-blue-500/30' : 'bg-slate-950 border-white/5 hover:border-white/20'}`}>
                  <div className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 transition-colors ${editingVolunteer.permissions.includes(mod.id) ? 'bg-blue-600 border-blue-500' : 'bg-slate-800 border-slate-600'}`}>
                    {editingVolunteer.permissions.includes(mod.id) && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className={`text-sm font-bold ${editingVolunteer.permissions.includes(mod.id) ? 'text-blue-400' : 'text-slate-400'}`}>{mod.label}</span>
                  <input type="checkbox" className="hidden" checked={editingVolunteer.permissions.includes(mod.id)} onChange={() => togglePermission(mod.id)} />
                </label>
              ))}
            </div>

            <div className="p-5 border-t border-white/5 flex justify-end gap-3 bg-slate-950/50">
              <button onClick={() => setPermissionsModalOpen(false)} className="px-6 py-3 font-bold text-slate-400 bg-transparent">Cancelar</button>
              <button onClick={handleSavePermissions} disabled={isSubmitting} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar Permissões"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* --- MODAIS DE FEEDBACK E EXCLUSÃO --- */}
      {creationFeedback && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl p-6 text-center">
            {creationFeedback.error ? (
              <>
                <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto mb-4"><AlertTriangle className="w-8 h-8" /></div>
                <h2 className="text-xl font-black text-white mb-2">Falha no Registro</h2>
                <p className="text-xs text-slate-400 mb-6">{creationFeedback.error}</p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto mb-4"><CheckCircle2 className="w-10 h-10" /></div>
                <h2 className="text-xl font-black text-white mb-2">Conta Sincronizada!</h2>
                <p className="text-xs text-slate-400 mb-6">O e-mail foi disparado para o voluntário com a senha provisória e a exigência de alteração no primeiro acesso.</p>
              </>
            )}
            <button onClick={() => setCreationFeedback(null)} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl">Fechar</button>
          </motion.div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl p-6 text-center">
            <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-500/20"><AlertTriangle className="w-8 h-8 text-rose-500" /></div>
            <h2 className="text-xl font-black text-white mb-2">Remover Acesso?</h2>
            <p className="text-sm text-slate-400 mb-6">O prontuário será mantido, mas o login será desativado permanentemente.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModalOpen(false)} className="flex-1 py-3 bg-slate-800 text-slate-300 font-bold rounded-xl">Cancelar</button>
              <button onClick={confirmDelete} className="flex-1 py-3 bg-rose-600 text-white font-bold rounded-xl">Remover</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}