import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { Search, Plus, Grid, List, Eye, Edit, Skull, Heart, FileText, Loader2, X, Check, AlertTriangle, MessageSquare, Phone, Mail, User, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import emailjs from '@emailjs/browser';

// --- INTERFACES ---
interface Animal {
  id: string;
  name: string;
  species: string;
  sex: string;
  ageGroup: string;
  status: string;
  coat: string;
  tag?: string | null;
  image: string;
  gallery: string[];
  description: string;
  vacinado: boolean;
  castrado: boolean;
  vermifugado: boolean;
  microchipado: boolean;
  adoptedDate?: string;
  adopter?: string;
  lastFollowUp?: string;
  createdBy?: string;
}

interface AdoptionRequest {
  id: string;
  animalId: string;
  animalName: string;
  nomeCandidato: string;
  email: string;
  telefone: string;
  mensagem: string;
  dataRequisicao: string;
  status: 'Pendente' | 'Aprovada' | 'Rejeitada';
}

// --- VARIANTES DE ANIMAÇÃO ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 30 } }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Em cuidado': return 'bg-emerald-500/20 text-emerald-400';
    case 'Para Adoção': return 'bg-blue-500/20 text-blue-400';
    case 'Pendente': return 'bg-amber-500/20 text-amber-400';
    case 'Em tratamento grave': return 'bg-rose-500/20 text-rose-400';
    case 'Óbito': return 'bg-slate-500/20 text-slate-400';
    case 'Adotado': return 'bg-blue-500/20 text-blue-400';
    default: return 'bg-slate-500/20 text-slate-400';
  }
};

const emptyAnimalState = {
  name: "", species: "Cachorro", sex: "Macho", ageGroup: "Jovem", coat: "Curta",
  status: "Em cuidado", description: "", image: "",
  vacinado: false, castrado: false, vermifugado: false, microchipado: false
};

export function AnimalList() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  
  const isAdoptionTab = location.pathname.includes("adocao") || searchParams.get("tab") === "adoption";
  
  const [adoptionSubTab, setAdoptionSubTab] = useState<"requests" | "followup">("requests");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [requests, setRequests] = useState<AdoptionRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingAnimalId, setEditingAnimalId] = useState<string | null>(null);
  const [newAnimal, setNewAnimal] = useState(emptyAnimalState);
  
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [animalToDelete, setAnimalToDelete] = useState<string | null>(null);

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [isProcessingRequest, setIsProcessingRequest] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  
  const [requestActionData, setRequestActionData] = useState<{
    requestId: string, 
    action: 'Aprovada' | 'Rejeitada', 
    animalId: string, 
    adopterName: string,
    adopterEmail: string,
    animalName: string
  } | null>(null);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const snapAnimais = await getDocs(collection(db, 'animais'));
      setAnimals(snapAnimais.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Animal[]);

      const snapReqs = await getDocs(collection(db, 'formularios_adocao'));
      setRequests(snapReqs.docs.map(doc => ({ id: doc.id, ...doc.data() })) as AdoptionRequest[]);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const filteredAnimals = animals.filter(a => {
    const matchesSearch = (a.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    const isAdoptedTab = isAdoptionTab ? a.status === "Adotado" : a.status !== "Adotado";
    return matchesSearch && isAdoptedTab;
  });

  const pendingRequests = requests.filter(r => r.status === 'Pendente');

  const handleSubmitAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const gestorLogado = auth.currentUser?.email || "Sistema";

    try {
      if (editingAnimalId) {
        await updateDoc(doc(db, 'animais', editingAnimalId), {
          ...newAnimal,
          gallery: [newAnimal.image] 
        });
      } else {
        await addDoc(collection(db, 'animais'), {
          ...newAnimal,
          gallery: [newAnimal.image],
          tag: null,
          createdBy: gestorLogado 
        });
      }
      setIsAddModalOpen(false);
      setEditingAnimalId(null);
      setNewAnimal(emptyAnimalState);
      fetchAllData();
    } catch (error) {
      console.error("Erro ao guardar animal:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (animal: Animal) => {
    setEditingAnimalId(animal.id);
    setNewAnimal({
      name: animal.name || "", species: animal.species || "Cachorro", sex: animal.sex || "Macho",
      ageGroup: animal.ageGroup || "Jovem", coat: animal.coat || "Curta", status: animal.status || "Em cuidado",
      description: animal.description || "", image: animal.image || "", vacinado: animal.vacinado || false,
      castrado: animal.castrado || false, vermifugado: animal.vermifugado || false, microchipado: animal.microchipado || false
    });
    setIsAddModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setAnimalToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!animalToDelete) return;
    try {
      await deleteDoc(doc(db, 'animais', animalToDelete));
      setDeleteModalOpen(false);
      setAnimalToDelete(null);
      fetchAllData(); 
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };

  const confirmRevertAdoption = async (animalId: string) => {
    if (window.confirm("⚠️ Tem a certeza que deseja desfazer esta adoção? O animal voltará para a lista de adoção do abrigo.")) {
      try {
        await updateDoc(doc(db, 'animais', animalId), {
          status: 'Para Adoção',
          adopter: '',
          adoptedDate: ''
        });
        fetchAllData(); 
      } catch (error) {
        console.error("Erro ao reverter adoção:", error);
      }
    }
  };

  const handleRequestAction = (requestId: string, action: 'Aprovada' | 'Rejeitada', animalId: string, adopterName: string, adopterEmail: string, animalName: string) => {
    setRequestError(null); 
    setRequestActionData({ 
      requestId, action, animalId, adopterName, adopterEmail, animalName 
    });
    setRequestModalOpen(true);
  };

  const confirmRequestAction = async () => {
    if (!requestActionData) return;
    setIsProcessingRequest(true);
    setRequestError(null);
    
    const { requestId, action, animalId, adopterName, adopterEmail, animalName } = requestActionData;
    
    try {
      await updateDoc(doc(db, 'formularios_adocao', requestId), { status: action });
      
      if (action === 'Aprovada' && animalId) {
        const hoje = new Date().toLocaleDateString('pt-BR');
        await updateDoc(doc(db, 'animais', animalId), { 
          status: 'Adotado',
          adopter: adopterName,
          adoptedDate: hoje
        });
      }

      if (adopterEmail) {
        const mensagem_extra = action === 'Aprovada'
          ? 'Dirija-se à UERN (Campus Avançado de Natal) - Sala da Coordenação do CampusPet, de Segunda a Sexta, das 08h às 17h. Traga documento de identificação com foto e caixa de transporte (para gatos) ou coleira/guia (para cães). O Termo de Adoção Responsável será assinado no local.'
          : 'As nossas avaliações levam em conta as necessidades específicas de saúde, espaço e comportamento de cada animal. Esta decisão não impede que se candidate futuramente para adotar outro pet que se encaixe melhor no seu perfil e rotina.';

        const templateParams = {
          user_email: adopterEmail,
          to_name: adopterName,
          animal_name: animalName,
          action_status: action === 'Aprovada' ? 'APROVADO ✅' : 'NÃO APROVADO ❌',
          mensagem_extra,
        };

        await emailjs.send(
          'REMOVIDO',
          'REMOVIDO',
          templateParams,
          'REMOVIDO'
        );
      }
      
      await fetchAllData(); 
      setRequestModalOpen(false);
      setRequestActionData(null);
    } catch (error: any) {
      console.error("Erro ao processar solicitação:", error);
      const msg = error?.text || error?.message || JSON.stringify(error);
      setRequestError(`Erro ao enviar e-mail: ${msg}`);
    } finally {
      setIsProcessingRequest(false);
    }
  };

  return (
    <>
      {isAdoptionTab ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Centro de Adoções</h1>
              <p className="text-slate-400">Gerencie as solicitações recebidas e o acompanhamento pós-adoção.</p>
            </div>
            
            <div className="flex gap-2 p-1 bg-slate-900/80 border border-white/5 rounded-xl w-fit">
              <button 
                onClick={() => setAdoptionSubTab('requests')} 
                className={`px-4 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${adoptionSubTab === 'requests' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <FileText className="w-4 h-4" /> Solicitações
                {pendingRequests.length > 0 && <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full">{pendingRequests.length}</span>}
              </button>
              <button 
                onClick={() => setAdoptionSubTab('followup')} 
                className={`px-4 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${adoptionSubTab === 'followup' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <Heart className="w-4 h-4" /> Follow-up
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
          ) : adoptionSubTab === 'requests' ? (
            <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-6" variants={containerVariants} initial="hidden" animate="visible">
              {pendingRequests.map((req) => {
                const animalAlvo = animals.find(a => a.id === req.animalId);
                return (
                  <motion.div key={req.id} variants={itemVariants}>
                    <GlassCard>
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4 border-b border-white/5 pb-4">
                          <div>
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Deseja Adotar</p>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                              {animalAlvo?.image && <img src={animalAlvo.image} className="w-6 h-6 rounded-full object-cover" />}
                              {req.animalName || 'Animal não identificado'}
                            </h3>
                          </div>
                          <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                            {req.status}
                          </span>
                        </div>

                        <div className="space-y-3 mb-6">
                          <div className="flex items-center gap-3 text-sm text-slate-300">
                            <User className="w-4 h-4 text-slate-500" /> <span className="font-bold text-white">{req.nomeCandidato || 'Anónimo'}</span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-slate-300">
                            <Phone className="w-4 h-4 text-slate-500" /> {req.telefone || 'Sem contacto'}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-slate-300">
                            <Mail className="w-4 h-4 text-slate-500" /> {req.email || 'Sem e-mail'}
                          </div>
                          {req.mensagem && (
                            <div className="mt-4 p-4 bg-slate-900/50 border border-white/5 rounded-xl">
                              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-2 flex items-center gap-2"><MessageSquare className="w-3 h-3"/> Mensagem do Candidato</p>
                              <p className="text-sm text-slate-300 italic">"{req.mensagem}"</p>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-3">
                          <button onClick={() => handleRequestAction(req.id, 'Aprovada', req.animalId, req.nomeCandidato, req.email, req.animalName)} className="flex-1 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer">
                            <CheckCircle2 className="w-4 h-4" /> Aprovar
                          </button>
                          <button onClick={() => handleRequestAction(req.id, 'Rejeitada', req.animalId, req.nomeCandidato, req.email, req.animalName)} className="flex-1 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer">
                            <XCircle className="w-4 h-4" /> Rejeitar
                          </button>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                )
              })}
              {pendingRequests.length === 0 && (
                <div className="col-span-full py-16 text-center bg-slate-900/30 border border-white/5 rounded-[2rem]">
                  <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400 font-medium">Nenhuma nova solicitação de adoção pendente.</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" variants={containerVariants} initial="hidden" animate="visible">
              {filteredAnimals.map((animal) => (
                <motion.div key={animal.id} variants={itemVariants}>
                  <GlassCard hover>
                    <div className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-16 h-16 rounded-xl bg-slate-800 overflow-hidden shrink-0 shadow-inner">
                          {animal.image ? <img src={animal.image} alt={animal.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🐾</div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-white mb-1">{animal.name}</h3>
                          <p className="text-sm text-slate-400 font-medium truncate">Adotante: <span className="text-white">{animal.adopter || "Não registrado"}</span></p>
                          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mt-1.5">Adotado em {animal.adoptedDate || "--"}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mb-5 p-3 bg-slate-900/50 rounded-xl border border-white/5">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Último Follow-up</span>
                        <span className={`text-xs font-bold ${animal.lastFollowUp === "Atenção" ? "text-amber-400" : "text-blue-400"}`}>
                          {animal.lastFollowUp || "Pendente"}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Link to={`/animais/${animal.id}`} className="flex-1 px-3 py-3 bg-slate-800 hover:bg-blue-600 border border-white/5 hover:border-blue-500 text-white rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-colors shadow-lg">
                          <Heart className="w-4 h-4" /> Prontuário
                        </Link>
                        <button 
                          onClick={() => confirmRevertAdoption(animal.id)} 
                          className="px-4 py-3 bg-slate-800 hover:bg-amber-500/20 border border-white/5 hover:border-amber-500/50 text-slate-400 hover:text-amber-400 rounded-xl flex items-center justify-center transition-colors shadow-lg"
                          title="Desfazer Adoção"
                        >
                          <RotateCcw className="w-5 h-5" />
                        </button>
                      </div>

                    </div>
                  </GlassCard>
                </motion.div>
              ))}
              {filteredAnimals.length === 0 && (
                <div className="col-span-full py-16 text-center bg-slate-900/30 border border-white/5 rounded-[2rem]">
                  <Heart className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400 font-medium">Nenhum animal em processo de follow-up.</p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Inventário do Abrigo</h1>
              <p className="text-slate-400">{filteredAnimals.length} animais sob cuidados do projeto</p>
            </div>
            <button 
              onClick={() => { setEditingAnimalId(null); setNewAnimal(emptyAnimalState); setIsAddModalOpen(true); }}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
            >
              <Plus className="w-5 h-5" /> Cadastrar Animal
            </button>
          </div>

          <GlassCard>
            <div className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar animal pelo nome..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="flex gap-2 border border-white/10 rounded-xl p-1 bg-slate-900/50">
                  <button onClick={() => setViewMode("grid")} className={`p-2.5 rounded-lg transition-colors ${viewMode === "grid" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}>
                    <Grid className="w-5 h-5" />
                  </button>
                  <button onClick={() => setViewMode("table")} className={`p-2.5 rounded-lg transition-colors ${viewMode === "table" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}>
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </GlassCard>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
            </div>
          ) : viewMode === "grid" ? (
            <motion.div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" variants={containerVariants} initial="hidden" animate="visible">
              {filteredAnimals.map((animal) => (
                <motion.div key={animal.id} variants={itemVariants}>
                  <GlassCard hover>
                    <div className={`p-6 ${animal.status === "Pendente" ? "border-l-4 border-amber-500" : ""}`}>
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-16 h-16 rounded-xl bg-slate-800 overflow-hidden shrink-0 shadow-inner">
                          {animal.image ? <img src={animal.image} alt={animal.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🐾</div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xl font-black text-white mb-0.5 truncate">{animal.name}</h3>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{animal.species} • {animal.sex}</p>
                          <p className="text-[10px] text-slate-500 mt-1 truncate">Registo: {animal.createdBy || "Sistema"}</p>
                          {animal.tag && <p className="text-[10px] font-bold text-purple-400 mt-1.5 bg-purple-500/10 w-fit px-2 py-0.5 rounded border border-purple-500/20">Tag: {animal.tag}</p>}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mb-5">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-current/20 ${getStatusColor(animal.status)}`}>
                          {animal.status}
                        </span>
                        <span className="text-xs font-bold text-slate-500 bg-white/5 px-2 py-1 rounded-md">{animal.ageGroup}</span>
                      </div>
                      <div className="flex gap-2">
                        <Link to={`/animais/${animal.id}`} className="flex-1 px-3 py-2.5 bg-slate-800/80 hover:bg-blue-600 text-white rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-colors group border border-white/5 hover:border-blue-500">
                          <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" /> Prontuário
                        </Link>
                        <button onClick={() => handleEditClick(animal)} className="px-3 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-white rounded-xl transition-colors border border-white/5">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteClick(animal.id)} className="px-3 py-2.5 bg-slate-800/80 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 rounded-xl transition-colors border border-white/5">
                          <Skull className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <GlassCard>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10 bg-slate-900/50">
                      <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Animal</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Espécie/Sexo</th>
                      <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAnimals.map((animal) => (
                      <tr key={animal.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-slate-800 overflow-hidden shrink-0 border border-white/5">
                               {animal.image && <img src={animal.image} className="w-full h-full object-cover" />}
                            </div>
                            <div>
                              <span className="font-bold text-white block">{animal.name}</span>
                              <span className="text-[9px] text-slate-500 block truncate max-w-[150px]">Por: {animal.createdBy || "Sistema"}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-400">{animal.species} • {animal.sex}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-current/20 ${getStatusColor(animal.status)}`}>
                            {animal.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link to={`/animais/${animal.id}`} className="p-2.5 bg-slate-800 hover:bg-blue-600 border border-white/5 hover:border-blue-500 rounded-lg text-slate-400 hover:text-white transition-colors">
                              <Eye className="w-4 h-4" />
                            </Link>
                            <button onClick={() => handleEditClick(animal)} className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-white/5 rounded-lg text-slate-400 hover:text-white transition-colors">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteClick(animal.id)} className="p-2.5 bg-slate-800 hover:bg-rose-500/20 border border-white/5 hover:border-rose-500/30 rounded-lg text-slate-400 hover:text-rose-400 transition-colors">
                              <Skull className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* 👇 MODAL GLOBAL CORRIGIDO */}
      {requestModalOpen && requestActionData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            
            {/* NOVO LAYOUT DO CONTEÚDO DO MODAL */}
            <div className="p-6 md:p-8 text-center flex flex-col items-center">
              
              {requestError && (
                <div className="w-full mb-6 bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-start gap-3 text-rose-400 text-sm font-bold text-left animate-in slide-in-from-top-2">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{requestError}</p>
                </div>
              )}
              
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5 border ${requestActionData.action === 'Aprovada' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                {requestActionData.action === 'Aprovada' ? <CheckCircle2 className="w-8 h-8 text-emerald-500" /> : <XCircle className="w-8 h-8 text-rose-500" />}
              </div>
              
              <h2 className="text-2xl font-black text-white mb-3">
                {requestActionData.action === 'Aprovada' ? 'Aprovar Adoção?' : 'Rejeitar Solicitação?'}
              </h2>
              
              <p className="text-sm text-slate-400 leading-relaxed">
                {requestActionData.action === 'Aprovada' 
                  ? `Tem a certeza que deseja aprovar a adoção para ${requestActionData.adopterName}? Um e-mail será enviado automaticamente com as instruções.` 
                  : `Tem a certeza que deseja rejeitar esta solicitação de ${requestActionData.adopterName}? Um e-mail será enviado comunicando a decisão.`}
              </p>
            </div>

            <div className="p-5 border-t border-white/5 flex justify-center gap-3 bg-slate-950/50">
              <button onClick={() => setRequestModalOpen(false)} disabled={isProcessingRequest} className="flex-1 px-6 py-3 font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50">
                Cancelar
              </button>
              <button onClick={confirmRequestAction} disabled={isProcessingRequest} className={`flex-1 px-6 py-3 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 flex justify-center items-center gap-2 disabled:opacity-50 ${requestActionData.action === 'Aprovada' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20' : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'}`}>
                {isProcessingRequest ? <><Loader2 className="w-4 h-4 animate-spin" /> A processar...</> : <>{requestActionData.action === 'Aprovada' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}{requestActionData.action === 'Aprovada' ? 'Sim, Aprovar' : 'Sim, Rejeitar'}</>}
              </button>
            </div>

          </motion.div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 md:p-8 text-center">
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-500/20">
                <AlertTriangle className="w-8 h-8 text-rose-500" />
              </div>
              <h2 className="text-2xl font-black text-white mb-2">Excluir Animal?</h2>
              <p className="text-sm text-slate-400">Tem a certeza que deseja excluir este registo? Esta ação não pode ser desfeita.</p>
            </div>
            <div className="p-5 border-t border-white/5 flex justify-center gap-3 bg-slate-950/50">
              <button onClick={() => setDeleteModalOpen(false)} className="flex-1 px-6 py-3 font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">Cancelar</button>
              <button onClick={confirmDelete} className="flex-1 px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow-lg shadow-rose-600/20 transition-all active:scale-95 flex justify-center items-center gap-2"><Skull className="w-4 h-4" /> Sim, Excluir</button>
            </div>
          </motion.div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-3xl bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center shrink-0 bg-slate-950/50">
              <div>
                <h2 className="text-2xl font-black text-white">{editingAnimalId ? 'Editar Registo' : 'Cadastrar Novo Animal'}</h2>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
              <form id="add-animal-form" onSubmit={handleSubmitAnimal} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome do Animal *</label>
                    <input required type="text" value={newAnimal.name} onChange={e => setNewAnimal({...newAnimal, name: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-colors" placeholder="Ex: Thor" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Link da Foto (URL) *</label>
                    <input required type="url" value={newAnimal.image} onChange={e => setNewAnimal({...newAnimal, image: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-colors" placeholder="https://..." />
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Espécie</label>
                    <select value={newAnimal.species} onChange={e => setNewAnimal({...newAnimal, species: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 cursor-pointer appearance-none"><option value="Cachorro">Cachorro</option><option value="Gato">Gato</option></select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sexo</label>
                    <select value={newAnimal.sex} onChange={e => setNewAnimal({...newAnimal, sex: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 cursor-pointer appearance-none"><option value="Macho">Macho</option><option value="Fêmea">Fêmea</option></select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Fase</label>
                    <select value={newAnimal.ageGroup} onChange={e => setNewAnimal({...newAnimal, ageGroup: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 cursor-pointer appearance-none"><option value="Filhote">Filhote</option><option value="Jovem">Jovem</option><option value="Adulto">Adulto</option><option value="Idoso">Idoso</option></select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Status Inicial</label>
                    <select value={newAnimal.status} onChange={e => setNewAnimal({...newAnimal, status: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 cursor-pointer appearance-none"><option value="Em cuidado">Em cuidado (Abrigo)</option><option value="Para Adoção">Pronto para Adoção</option><option value="Em tratamento grave">Em tratamento grave</option><option value="Adotado">Adotado</option></select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Descrição</label>
                  <textarea required rows={3} value={newAnimal.description} onChange={e => setNewAnimal({...newAnimal, description: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-colors resize-none"></textarea>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 block">Protocolo de Saúde Concluído</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {['vacinado', 'castrado', 'vermifugado', 'microchipado'].map((tag) => (
                      <label key={tag} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${newAnimal[tag as keyof typeof newAnimal] ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-950 border-white/5 hover:border-white/20'}`}>
                        <div className={`w-5 h-5 rounded flex items-center justify-center border ${newAnimal[tag as keyof typeof newAnimal] ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-900 border-slate-700'}`}>{newAnimal[tag as keyof typeof newAnimal] && <Check className="w-3 h-3 text-white" />}</div>
                        <span className={`text-sm font-bold capitalize ${newAnimal[tag as keyof typeof newAnimal] ? 'text-emerald-400' : 'text-slate-400'}`}>{tag}</span>
                        <input type="checkbox" className="hidden" checked={newAnimal[tag as keyof typeof newAnimal] as boolean} onChange={(e) => setNewAnimal({...newAnimal, [tag]: e.target.checked})} />
                      </label>
                    ))}
                  </div>
                </div>
              </form>
            </div>
            <div className="p-6 border-t border-white/5 flex justify-end gap-3 shrink-0 bg-slate-950/50">
              <button onClick={() => setIsAddModalOpen(false)} className="px-6 py-3 font-bold text-slate-400 hover:text-white transition-colors">Cancelar</button>
              <button form="add-animal-form" type="submit" disabled={isSubmitting} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-xl flex items-center gap-2">
                {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Salvando...</> : editingAnimalId ? <><Edit className="w-5 h-5" /> Atualizar Registo</> : <><Plus className="w-5 h-5" /> Cadastrar Animal</>}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}