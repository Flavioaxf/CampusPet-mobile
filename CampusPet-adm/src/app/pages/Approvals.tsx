import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { 
  Check, X, Loader2, User, Clock, ArrowRight, 
  FileText, Scale, Activity, MapPin, AlertTriangle, 
  CheckCircle2, XCircle, Map 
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
  requestedBy: string;
  requestedAt: string;
  newData: {
    name: string;
    type: string;
    description: string;
    position: [number, number];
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

export function Approvals() {
  const [loading, setLoading] = useState(true);
  
  // Filas de Trabalho
  const [animalChanges, setAnimalChanges] = useState<PendingAnimalChange[]>([]);
  const [newPoints, setNewPoints] = useState<PendingPoint[]>([]);
  const [emergencies, setEmergencies] = useState<PendingEmergency[]>([]);

  // Estados do Modal do Sistema
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeAction, setActiveAction] = useState<{
    category: "animal" | "ponto" | "emergencia";
    data: any;
    status: "Aprovado" | "Rejeitado" | "Resolvido";
  } | null>(null);

  // 1. Escutadores em Tempo Real (onSnapshot)
  useEffect(() => {
    setLoading(true);

    // Escutar Edições de Animais
    const unsubAnimals = onSnapshot(collection(db, "pendencias"), (snap) => {
      setAnimalChanges(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingAnimalChange[]);
    });

    // Escutar Solicitações de Novos Pontos
    const qPontos = query(collection(db, "aprovacoes"), where("status", "==", "Pendente"));
    const unsubPoints = onSnapshot(qPontos, (snap) => {
      setNewPoints(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingPoint[]);
    });

    // Escutar Emergências do Mapa
    const qEmergencias = query(collection(db, "denuncias"), where("status", "==", "Pendente"));
    const unsubEmergencies = onSnapshot(qEmergencias, (snap) => {
      setEmergencies(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingEmergency[]);
      setLoading(false);
    });

    return () => {
      unsubAnimals();
      unsubPoints();
      unsubEmergencies();
    };
  }, []);

  // 2. Preparar Ação (Abre o Modal)
  const handleTriggerAction = (category: "animal" | "ponto" | "emergencia", data: any, status: "Aprovado" | "Rejeitado" | "Resolvido") => {
    setActiveAction({ category, data, status });
    setApprovalModalOpen(true);
  };

  // 3. Executar Operação no Firebase
  const handleConfirmAction = async () => {
    if (!activeAction) return;
    setIsProcessing(true);

    const { category, data, status } = activeAction;

    try {
      if (category === "animal") {
        if (status === "Aprovado") {
          const animalRef = doc(db, "animais", data.animalId);
          let formattedValue: any = data.newValue;
          if (data.newValue === "true") formattedValue = true;
          if (data.newValue === "false") formattedValue = false;
          if (!isNaN(Number(data.newValue)) && data.fieldAffected === "weight") formattedValue = Number(data.newValue);
          
          await updateDoc(animalRef, { [data.fieldAffected]: formattedValue });
        }
        await deleteDoc(doc(db, "pendencias", data.id));

      } else if (category === "ponto") {
        if (status === "Aprovado") {
          // Cria o ponto oficial no mapa
          await addDoc(collection(db, "pontos_alimentacao"), {
            name: data.newData.name,
            type: data.newData.type,
            description: data.newData.description,
            position: data.newData.position,
            status: "Normal",
            createdBy: data.requestedBy
          });
        }
        // Atualiza status da solicitação
        await updateDoc(doc(db, "aprovacoes", data.id), { status: status });

      } else if (category === "emergencia") {
        // Marca a ocorrência como resolvida
        await updateDoc(doc(db, "denuncias", data.id), { status: "Resolvido" });
      }

      setApprovalModalOpen(false);
      setTimeout(() => setActiveAction(null), 300);
    } catch (error) {
      console.error("Erro ao processar decisão administrativa:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const totalPendencias = animalChanges.length + newPoints.length + emergencies.length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Central de Operações</h1>
        <p className="text-slate-400">
          {loading ? "Sincronizando satélite..." : `${totalPendencias} itens a aguardar ação administrativa.`}
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* SESSÃO 1: EMERGÊNCIAS DO MAPA (Prioridade Máxima) */}
          {emergencies.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-black text-rose-400 flex items-center gap-2 uppercase tracking-widest border-b border-rose-500/20 pb-2">
                <AlertTriangle className="w-5 h-5" /> Alertas de Emergência
              </h2>
              {emergencies.map((em) => (
                <GlassCard key={em.id}>
                  <div className="p-6 bg-rose-500/5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-white mb-1">{em.tipo}</h3>
                        <p className="text-sm text-slate-300 leading-relaxed mb-3">{em.descricao}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500 uppercase tracking-wider">
                          <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {em.author}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(em.data).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</span>
                          {em.position && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1 text-emerald-400"><MapPin className="w-3.5 h-3.5" /> Coordenadas GPS Gravadas</span>
                            </>
                          )}
                        </div>
                      </div>
                      <button 
                        onClick={() => handleTriggerAction("emergencia", em, "Resolvido")}
                        className="py-3 px-6 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-rose-600/20 shrink-0"
                      >
                        <Check className="w-5 h-5" /> Baixar Ocorrência
                      </button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* SESSÃO 2: SOLICITAÇÕES DE NOVOS PONTOS (Mapa) */}
          {newPoints.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-black text-blue-400 flex items-center gap-2 uppercase tracking-widest border-b border-blue-500/20 pb-2">
                <Map className="w-5 h-5" /> Mapeamento de Pontos Físicos
              </h2>
              {newPoints.map((pt) => (
                <GlassCard key={pt.id}>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-4 mb-4 border-b border-white/5 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white">{pt.newData.name}</h3>
                          <div className="flex items-center gap-3 text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {pt.requestedBy}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-5 space-y-1">
                      <p className="text-sm font-medium text-slate-300"><strong className="text-white">Tipo de Estrutura:</strong> {pt.newData.type}</p>
                      <p className="text-sm font-medium text-slate-300"><strong className="text-white">Referência:</strong> {pt.newData.description || "Não informada"}</p>
                    </div>

                    <div className="flex gap-3">
                      <button onClick={() => handleTriggerAction("ponto", pt, "Aprovado")} className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors">
                        <Check className="w-4 h-4" /> Aprovar e Inserir no Mapa
                      </button>
                      <button onClick={() => handleTriggerAction("ponto", pt, "Rejeitado")} className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors">
                        <X className="w-4 h-4" /> Rejeitar Local
                      </button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* SESSÃO 3: EDIÇÕES DE FICHAS DE ANIMAIS */}
          {animalChanges.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-black text-slate-400 flex items-center gap-2 uppercase tracking-widest border-b border-white/10 pb-2">
                <FileText className="w-5 h-5" /> Revisão de Fichas Médicas
              </h2>
              {animalChanges.map((item) => (
                <GlassCard key={item.id}>
                  <div className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-4 border-b border-white/5 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-950/50 border border-white/5 flex items-center justify-center shadow-inner">
                          <Scale className="w-5 h-5 text-slate-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white">{item.type}</h3>
                          <div className="flex items-center gap-3 text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {item.volunteerName}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Animal Afetado</p>
                      <p className="text-base font-bold text-white flex items-center gap-2">🐾 {item.animalName}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                      <div className="p-4 bg-slate-950/40 border border-white/5 rounded-xl">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Antes</p>
                        <p className="text-sm font-bold text-slate-400">{item.oldValue}</p>
                      </div>
                      <div className="p-4 bg-slate-950/60 border border-blue-500/20 rounded-xl">
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Depois (Proposto)</p>
                        <p className="text-sm font-black text-emerald-400 flex items-center gap-2">
                          <ArrowRight className="w-4 h-4 text-slate-500" /> {item.newValue}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button onClick={() => handleTriggerAction("animal", item, "Aprovado")} className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors">
                        <Check className="w-4 h-4" /> Aprovar Alteração
                      </button>
                      <button onClick={() => handleTriggerAction("animal", item, "Rejeitado")} className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors">
                        <X className="w-4 h-4" /> Rejeitar
                      </button>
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
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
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
                  {activeAction.category === "emergencia" 
                    ? "Esta ação confirmará que a emergência foi atendida pela equipa no terreno. Ela será arquivada no histórico."
                    : activeAction.status === "Aprovado" 
                      ? "Os dados oficiais do sistema e o mapa geral serão atualizados imediatamente com esta validação."
                      : "Esta solicitação será descartada e não afetará os dados oficiais."
                  }
                </p>
              </div>

              <div className="p-5 border-t border-white/5 flex justify-center gap-3 bg-slate-950/50">
                <button onClick={() => setApprovalModalOpen(false)} disabled={isProcessing} className="flex-1 px-6 py-3 font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50">
                  Cancelar
                </button>
                <button onClick={handleConfirmAction} disabled={isProcessing} className={`flex-1 px-6 py-3 text-white font-bold rounded-xl shadow-lg flex justify-center items-center gap-2 disabled:opacity-50 ${
                  activeAction.status === "Aprovado" || activeAction.status === "Resolvido" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-rose-600 hover:bg-rose-500"
                }`}>
                  {isProcessing ? <><Loader2 className="w-4 h-4 animate-spin" /> Processando...</> : "Confirmar Ação"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}