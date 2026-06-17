import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { 
  Check, X, Loader2, User, Clock, ArrowRight, 
  FileText, Scale, Activity, MapPin, AlertTriangle, 
  CheckCircle2, XCircle, Map, PawPrint, Edit3 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, doc, updateDoc, deleteDoc, onSnapshot, query, where, addDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

// --- INTERFACES ---
interface PendingAnimalChange {
  id: string;
  type: string;
  animalId: string;
  animalName: string;
  volunteerName: string;
  timeAgo: string;
  fieldAffected: string;
  oldValue: string;
  newValue: string;
}

interface PendingPoint {
  id: string;
  type: string;
  requestedBy: string;
  requestedAt: string;
  newData: {
    name: string;
    type: string;
    description: string;
    position: [number, number];
  };
}

interface PendingNewAnimal {
  id: string;
  type: string;
  requestedBy: string;
  requestedAt: string;
  newData: {
    name: string;
    species: string;
    sex: string;
    ageGroup: string;
    coat: string;
    status: string;
    location: string;
    description: string;
    image?: string;
  };
}

interface PendingEmergency {
  id: string;
  tipo: string;
  descricao: string;
  author: string;
  data: string;
  position: [number, number] | null;
}

// 👇 NOVA INTERFACE PARA A EDIÇÃO DE PERFIL COMPLETO
interface PendingProfileEdit {
  id: string;
  type: string;
  animalId: string;
  animalName: string;
  requestedBy: string;
  requestedAt: string;
  status: string;
  newData: any;
  oldData: any;
}

export function Approvals() {
  const [loading, setLoading] = useState(true);
  
  // Filas de Trabalho Separadas
  const [animalChanges, setAnimalChanges] = useState<PendingAnimalChange[]>([]);
  const [newPoints, setNewPoints] = useState<PendingPoint[]>([]);
  const [newAnimals, setNewAnimals] = useState<PendingNewAnimal[]>([]);
  const [emergencies, setEmergencies] = useState<PendingEmergency[]>([]);
  const [profileEdits, setProfileEdits] = useState<PendingProfileEdit[]>([]); // 👇 NOVA FILA

  // Estados do Modal do Sistema
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeAction, setActiveAction] = useState<{
    category: "animal_edicao" | "novo_ponto" | "novo_animal" | "emergencia" | "edicao_perfil"; // 👇 NOVA CATEGORIA
    data: any;
    status: "Aprovado" | "Rejeitado" | "Resolvido";
  } | null>(null);

  // 1. Escutadores em Tempo Real com Filtros Estritos (where)
  useEffect(() => {
    setLoading(true);

    // Fila A: Mudanças em fichas existentes (peso, castração, etc.)
    const unsubAnimals = onSnapshot(collection(db, "pendencias"), (snap) => {
      setAnimalChanges(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingAnimalChange[]);
    });

    // Fila B: APENAS Novos Pontos Físicos de Alimentação
    const qPontos = query(
      collection(db, "aprovacoes"), 
      where("status", "==", "Pendente"),
      where("type", "==", "NOVO_PONTO")
    );
    const unsubPoints = onSnapshot(qPontos, (snap) => {
      setNewPoints(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingPoint[]);
    });

    // Fila C: APENAS Cadastros de Novos Animais para Revisão
    const qNovosAnimais = query(
      collection(db, "aprovacoes"), 
      where("status", "==", "Pendente"),
      where("type", "==", "CADASTRAR_ANIMAL")
    );
    const unsubNovosAnimais = onSnapshot(qNovosAnimais, (snap) => {
      setNewAnimals(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingNewAnimal[]);
    });

    // Fila D: Emergências em Tempo Real
    const qEmergencias = query(collection(db, "denuncias"), where("status", "==", "Pendente"));
    const unsubEmergencies = onSnapshot(qEmergencias, (snap) => {
      setEmergencies(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingEmergency[]);
    });

    // 👇 Fila E: APENAS Edição Completa de Perfil (Vindo do AnimalProfile.tsx)
    const qEdicaoPerfil = query(
      collection(db, "aprovacoes"), 
      where("status", "==", "Pendente"),
      where("type", "==", "EDITAR_ANIMAL")
    );
    const unsubEdicaoPerfil = onSnapshot(qEdicaoPerfil, (snap) => {
      setProfileEdits(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingProfileEdit[]);
      setLoading(false);
    });

    return () => {
      unsubAnimals();
      unsubPoints();
      unsubNovosAnimais();
      unsubEmergencies();
      unsubEdicaoPerfil(); // 👇 Limpa o listener
    };
  }, []);

  // 2. Preparar Ação (Abre o Modal)
  const handleTriggerAction = (category: "animal_edicao" | "novo_ponto" | "novo_animal" | "emergencia" | "edicao_perfil", data: any, status: "Aprovado" | "Rejeitado" | "Resolvido") => {
    setActiveAction({ category, data, status });
    setApprovalModalOpen(true);
  };

  // 3. Executar Operação Sincronizada no Firebase
  const handleConfirmAction = async () => {
    if (!activeAction) return;
    setIsProcessing(true);

    const { category, data, status } = activeAction;

    try {
      // Caso 1: Edição de Ficha Existente (pendencias antigas)
      if (category === "animal_edicao") {
        if (status === "Aprovado") {
          const animalRef = doc(db, "animais", data.animalId);
          let formattedValue: any = data.newValue;
          if (data.newValue === "true") formattedValue = true;
          if (data.newValue === "false") formattedValue = false;
          if (!isNaN(Number(data.newValue)) && data.fieldAffected === "weight") formattedValue = Number(data.newValue);
          
          await updateDoc(animalRef, { [data.fieldAffected]: formattedValue });
        }
        await deleteDoc(doc(db, "pendencias", data.id));

      // Caso 2: Novo Ponto no Mapa
      } else if (category === "novo_ponto") {
        if (status === "Aprovado") {
          await addDoc(collection(db, "pontos_alimentacao"), {
            name: data.newData.name,
            type: data.newData.type,
            description: data.newData.description,
            position: data.newData.position,
            status: "Normal",
            createdBy: data.requestedBy,
            createdAt: new Date().toISOString()
          });
        }
        await updateDoc(doc(db, "aprovacoes", data.id), { status: status });

      // Caso 3: Novo Animal na Sala de Espera
      } else if (category === "novo_animal") {
        if (status === "Aprovado") {
          await addDoc(collection(db, "animais"), {
            ...data.newData,
            createdBy: data.requestedBy,
            createdAt: new Date().toISOString()
          });
        }
        await updateDoc(doc(db, "aprovacoes", data.id), { status: status });

      // Caso 4: Emergência do Campo
      } else if (category === "emergencia") {
        await updateDoc(doc(db, "denuncias", data.id), { status: "Resolvido" });

      // 👇 Caso 5: Edição Completa de Perfil (NOVO)
      } else if (category === "edicao_perfil") {
        if (status === "Aprovado") {
          // Atualiza o documento principal do animal com os novos dados propostos
          await updateDoc(doc(db, "animais", data.animalId), data.newData);
        }
        // Atualiza a aprovação para Aprovada ou Rejeitada
        await updateDoc(doc(db, "aprovacoes", data.id), { status: status });
      }

      setApprovalModalOpen(false);
      setTimeout(() => setActiveAction(null), 300);
    } catch (error) {
      console.error("Erro ao processar decisão administrativa:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  // 👇 Função auxiliar para comparar alterações no perfil
  const getChangedFields = (oldData: any, newData: any) => {
    const changes: { key: string, old: string, new: string }[] = [];
    const fieldsToWatch = ['name', 'species', 'sex', 'ageGroup', 'status', 'description', 'coat', 'location'];
    const fieldLabels: Record<string, string> = {
      name: 'Nome', species: 'Espécie', sex: 'Sexo', ageGroup: 'Fase', status: 'Status', description: 'Descrição', coat: 'Pelagem', location: 'Localização'
    };

    fieldsToWatch.forEach(field => {
      if (newData[field] !== undefined && oldData[field] !== newData[field]) {
        changes.push({
          key: fieldLabels[field] || field,
          old: oldData[field] || 'Vazio',
          new: newData[field] || 'Vazio'
        });
      }
    });
    return changes;
  };

  const totalPendencias = animalChanges.length + newPoints.length + newAnimals.length + emergencies.length + profileEdits.length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Central de Operações</h1>
        <p className="text-slate-400">
          {loading ? "Sincronizando satélite..." : `${totalPendencias} itens aguardando ação administrativa.`}
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* SEÇÃO 1: ALERTAS DE EMERGÊNCIA */}
          {emergencies.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-black text-rose-400 flex items-center gap-2 uppercase tracking-widest border-b border-rose-500/20 pb-2">
                <AlertTriangle className="w-4 h-4" /> Alertas de Emergência ({emergencies.length})
              </h2>
              {emergencies.map((em) => (
                <GlassCard key={em.id}>
                  <div className="p-6 bg-rose-500/5 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{em.tipo}</h3>
                      <p className="text-sm text-slate-300 mb-3">{em.descricao}</p>
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Por: {em.author}</p>
                    </div>
                    <button onClick={() => handleTriggerAction("emergencia", em, "Resolvido")} className="py-3 px-6 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-sm shrink-0 shadow-lg shadow-rose-600/20">
                      Baixar Ocorrência
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* SEÇÃO 2: MAPEAMENTO DE PONTOS FÍSICOS */}
          {newPoints.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-black text-blue-400 flex items-center gap-2 uppercase tracking-widest border-b border-blue-500/20 pb-2">
                <Map className="w-4 h-4" /> Mapeamento de Pontos Físicos ({newPoints.length})
              </h2>
              {newPoints.map((pt) => (
                <GlassCard key={pt.id}>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center"><MapPin className="w-5 h-5" /></div>
                      <div>
                        <h3 className="text-lg font-bold text-white">{pt.newData.name}</h3>
                        <p className="text-xs text-slate-500 font-semibold">Solicitado por: {pt.requestedBy}</p>
                      </div>
                    </div>
                    <div className="text-sm text-slate-300 space-y-1">
                      <p><strong>Tipo de Estrutura:</strong> {pt.newData.type}</p>
                      <p><strong>Referência:</strong> {pt.newData.description || "Não informada"}</p>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => handleTriggerAction("novo_ponto", pt, "Aprovado")} className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-colors"><Check className="w-4 h-4" /> Aprovar e Inserir no Mapa</button>
                      <button onClick={() => handleTriggerAction("novo_ponto", pt, "Rejeitado")} className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-colors"><X className="w-4 h-4" /> Rejeitar Local</button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* SEÇÃO 3: REVISÃO DE CADASTRO DE ANIMAIS */}
          {newAnimals.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-black text-amber-400 flex items-center gap-2 uppercase tracking-widest border-b border-amber-500/20 pb-2">
                <PawPrint className="w-4 h-4" /> Solicitações de Inclusão de Pets ({newAnimals.length})
              </h2>
              {newAnimals.map((na) => (
                <GlassCard key={na.id}>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-xl">🐾</div>
                        <div>
                          <h3 className="text-lg font-black text-white">{na.newData.name}</h3>
                          <p className="text-xs text-slate-500 font-bold uppercase">Cadastrado por: {na.requestedBy}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-slate-950 border border-white/5 rounded-full text-[10px] font-black text-amber-400 uppercase tracking-wider">{na.newData.species}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-950/30 p-3 rounded-xl border border-white/5">
                      <p><strong>Sexo:</strong> {na.newData.sex}</p>
                      <p><strong>Fase da Vida:</strong> {na.newData.ageGroup}</p>
                      <p><strong>Pelagem:</strong> {na.newData.coat}</p>
                      <p><strong>Local Habitual:</strong> {na.newData.location || "Não informado"}</p>
                    </div>

                    {na.newData.description && (
                      <p className="text-xs text-slate-400 italic bg-slate-950/50 p-2.5 rounded-xl border border-white/5">"{na.newData.description}"</p>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button onClick={() => handleTriggerAction("novo_animal", na, "Aprovado")} className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-colors"><Check className="w-4 h-4" /> Validar e Publicar Ficha</button>
                      <button onClick={() => handleTriggerAction("novo_animal", na, "Rejeitado")} className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-colors"><X className="w-4 h-4" /> Descartar Cadastro</button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* 👇 NOVA SEÇÃO 4: EDIÇÃO DE PERFIL COMPLETO (Do Voluntário) */}
          {profileEdits.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-black text-purple-400 flex items-center gap-2 uppercase tracking-widest border-b border-purple-500/20 pb-2">
                <Edit3 className="w-4 h-4" /> Edições de Perfil ({profileEdits.length})
              </h2>
              {profileEdits.map((req) => {
                const changes = getChangedFields(req.oldData, req.newData);
                
                return (
                  <GlassCard key={req.id}>
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Animal Alvo</p>
                          <h3 className="text-xl font-bold text-white">{req.animalName}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center justify-end gap-1"><User className="w-3 h-3"/> Por: {req.requestedBy}</p>
                          <p className="text-xs text-slate-400 flex items-center justify-end gap-1"><Clock className="w-3 h-3"/> {new Date(req.requestedAt).toLocaleDateString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Alterações Solicitadas</p>
                        {changes.length === 0 ? (
                          <p className="text-sm text-slate-400 italic">Nenhuma alteração detectada nos campos principais.</p>
                        ) : (
                          <div className="space-y-2">
                            {changes.map((change, i) => (
                              <div key={i} className="flex flex-col gap-1.5 p-3 bg-slate-900/50 border border-white/5 rounded-lg">
                                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">{change.key}</p>
                                <div className="flex items-center gap-3 text-sm">
                                  <span className="text-slate-400 line-through truncate max-w-[120px]" title={change.old}>{change.old}</span>
                                  <ArrowRight className="w-4 h-4 text-slate-600 shrink-0" />
                                  <span className="text-emerald-400 font-bold truncate flex-1" title={change.new}>{change.new}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button onClick={() => handleTriggerAction("edicao_perfil", req, "Aprovado")} className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-bold rounded-xl text-xs flex items-center justify-center gap-2"><Check className="w-4 h-4" /> Aprovar Alterações</button>
                        <button onClick={() => handleTriggerAction("edicao_perfil", req, "Rejeitado")} className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-xl text-xs flex items-center justify-center gap-2"><X className="w-4 h-4" /> Rejeitar</button>
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}

          {/* SEÇÃO 5: ALTERAÇÕES PONTUAIS (O antigo) */}
          {animalChanges.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-black text-slate-400 flex items-center gap-2 uppercase tracking-widest border-b border-white/10 pb-2">
                <FileText className="w-4 h-4" /> Alterações de Dados Clínicos ({animalChanges.length})
              </h2>
              {animalChanges.map((item) => (
                <GlassCard key={item.id}>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">🔄 {item.type}</h3>
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Por: {item.volunteerName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Pet Alvo</p>
                      <p className="text-sm font-bold text-white">🐾 {item.animalName}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-950/40 border border-white/5 rounded-xl"><p className="text-[9px] font-bold text-slate-500 uppercase mb-0.5">Antes</p><p className="text-xs font-semibold text-slate-400">{item.oldValue}</p></div>
                      <div className="p-3 bg-slate-950/60 border border-blue-500/20 rounded-xl"><p className="text-[9px] font-bold text-blue-400 uppercase mb-0.5">Proposto</p><p className="text-xs font-bold text-emerald-400 flex items-center gap-1"><ArrowRight className="w-3 h-3 text-slate-500" /> {item.newValue}</p></div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => handleTriggerAction("animal_edicao", item, "Aprovado")} className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-bold rounded-xl text-xs flex items-center justify-center gap-2"><Check className="w-4 h-4" /> Salvar na Ficha</button>
                      <button onClick={() => handleTriggerAction("animal_edicao", item, "Rejeitado")} className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-xl text-xs flex items-center justify-center gap-2"><X className="w-4 h-4" /> Recusar</button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {totalPendencias === 0 && (
            <div className="py-20 text-center bg-slate-900/30 border border-white/5 rounded-[2rem]">
              <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 font-medium">Excelente trabalho! Tudo limpo e nenhuma pendência para revisão.</p>
            </div>
          )}
        </div>
      )}

      {/* --- MODAL DE CONFIRMAÇÃO DO SISTEMA --- */}
      <AnimatePresence>
        {approvalModalOpen && activeAction && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
              <div className="p-6 md:p-8 text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border ${
                  activeAction.status === "Aprovado" || activeAction.status === "Resolvido" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-rose-500/10 border-rose-500/20 text-rose-500"
                }`}>
                  {activeAction.status === "Aprovado" || activeAction.status === "Resolvido" ? <CheckCircle2 className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
                </div>
                <h2 className="text-2xl font-black text-white mb-2">
                  {activeAction.status === "Aprovado" ? "Confirmar Aprovação?" : activeAction.status === "Resolvido" ? "Baixar Ocorrência?" : "Rejeitar Solicitação?"}
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Os dados oficiais do sistema e o banco de dados do campus serão atualizados imediatamente com esta validação administrativa.
                </p>
              </div>
              <div className="p-5 border-t border-white/5 flex justify-center gap-3 bg-slate-950/50">
                <button onClick={() => setApprovalModalOpen(false)} disabled={isProcessing} className="flex-1 px-6 py-3 font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50">Cancelar</button>
                <button onClick={handleConfirmAction} disabled={isProcessing} className={`flex-1 px-6 py-3 text-white font-bold rounded-xl shadow-lg flex justify-center items-center gap-2 disabled:opacity-50 ${
                  activeAction.status === "Aprovado" || activeAction.status === "Resolvido" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-rose-600 hover:bg-rose-500"
                }`}>{isProcessing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processando...</> : "Confirmar Ação"}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}