import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { Check, X, Loader2, User, Clock, ArrowRight, FileText, Scale, Activity, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

// --- INTERFACES ---
interface PendingChange {
  id: string;
  type: "Edição de Animal" | "Status de Castração" | "Protocolo Clínico";
  animalId: string;
  animalName: string;
  volunteerName: string;
  timeAgo: string;
  fieldAffected: string; // Ex: 'weight', 'castrado'
  oldValue: string;
  newValue: string;
}

export function Approvals() {
  const [pendingChanges, setPendingChanges] = useState<PendingChange[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para os Modais Customizados do Sistema
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeAction, setActiveAction] = useState<{ change: PendingChange; status: "Aprovado" | "Rejeitado" } | null>(null);

  // 1. Buscar solicitações pendentes no Firebase
  const fetchPendingChanges = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "pendencias"));
      const loaded = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PendingChange[];
      setPendingChanges(loaded);
    } catch (error) {
      console.error("Erro ao carregar fila de aprovações:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingChanges();
  }, []);

  // 2. Preparar ação (Abre o Modal Customizado do Sistema)
  const handleTriggerAction = (change: PendingChange, status: "Aprovado" | "Rejeitado") => {
    setActiveAction({ change, status });
    setApprovalModalOpen(true);
  };

  // 3. Confirmar e Executar Operação no Firebase
  const handleConfirmAction = async () => {
    if (!activeAction) return;
    setIsProcessing(true);

    const { change, status } = activeAction;

    try {
      // Se for aprovado, aplica a mudança diretamente na ficha real do animal
      if (status === "Aprovado") {
        const animalRef = doc(db, "animais", change.animalId);
        
        // Conversão inteligente de tipos (Ex: se for boleano de castração ou número de peso)
        let formattedValue: any = change.newValue;
        if (change.newValue === "true") formattedValue = true;
        if (change.newValue === "false") formattedValue = false;
        if (!isNaN(Number(change.newValue)) && change.fieldAffected === "weight") {
          formattedValue = Number(change.newValue);
        }

        await updateDoc(animalRef, {
          [change.fieldAffected]: formattedValue
        });
      }

      // Em ambos os casos (Aprovado/Rejeitado), o pedido sai da fila de pendências
      await deleteDoc(doc(db, "pendencias", change.id));
      
      // Atualiza o estado local e fecha a janela
      setPendingChanges(prev => prev.filter(p => p.id !== change.id));
      setApprovalModalOpen(false);
      setActiveAction(null);
    } catch (error) {
      console.error("Erro ao processar decisão administrativa:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Retorna o ícone correto baseado no tipo de alteração que o cuidador fez
  const getActionIcon = (type: string) => {
    switch (type) {
      case "Edição de Animal": return <Scale className="w-5 h-5 text-blue-400" />;
      case "Status de Castração": return <Activity className="w-5 h-5 text-purple-400" />;
      default: return <FileText className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Aprovação de Pendências</h1>
        <p className="text-slate-400">
          {loading ? "A consultar fila..." : `${pendingChanges.length} itens aguardando aprovação administrativa`}
        </p>
      </div>

      {/* LISTA DE CARDS FLUIDOS */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
          <p className="text-slate-400 font-medium">Sincronizando registros com o banco de dados...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingChanges.map((item) => (
            <GlassCard key={item.id}>
              <div className="p-6">
                
                {/* Meta-dados Superior */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4 border-b border-white/5 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-950/50 border border-white/5 flex items-center justify-center shadow-inner">
                      {getActionIcon(item.type)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{item.type}</h3>
                      <div className="flex items-center gap-3 text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                        <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Por: {item.volunteerName}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.timeAgo}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Target Animal */}
                <div className="mb-4">
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Animal Afetado</p>
                  <p className="text-base font-bold text-white flex items-center gap-2">🐾 {item.animalName}</p>
                </div>

                {/* Caixa Comparativa: Antes vs Depois */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div className="p-4 bg-slate-950/40 border border-white/5 rounded-xl">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Antes</p>
                    <p className="text-sm font-bold text-slate-400">{item.oldValue}</p>
                  </div>
                  <div className="p-4 bg-slate-950/60 border border-blue-500/20 rounded-xl relative overflow-hidden">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Depois (Proposto)</p>
                    <p className="text-sm font-black text-emerald-400 flex items-center gap-2">
                      <ArrowRight className="w-4 h-4 text-slate-500" /> {item.newValue}
                    </p>
                  </div>
                </div>

                {/* Ações de Revisão */}
                <div className="flex gap-3">
                  <button 
                    onClick={() => handleTriggerAction(item, "Aprovado")}
                    className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Aprovar Alteração
                  </button>
                  <button 
                    onClick={() => handleTriggerAction(item, "Rejeitado")}
                    className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" /> Rejeitar
                  </button>
                </div>

              </div>
            </GlassCard>
          ))}

          {pendingChanges.length === 0 && (
            <div className="py-20 text-center bg-slate-900/30 border border-white/5 rounded-[2rem]">
              <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 font-medium">Excelente trabalho! Tudo limpo e nenhuma pendência para revisão.</p>
            </div>
          )}
        </div>
      )}

      {/* --- MODAL DE CONFIRMAÇÃO DO SISTEMA (Substitui Alertas Nativos) --- */}
      {approvalModalOpen && activeAction && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 md:p-8 text-center">
              
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border ${
                activeAction.status === "Aprovado" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-rose-500/10 border-rose-500/20 text-rose-500"
              }`}>
                {activeAction.status === "Aprovado" ? <CheckCircle2 className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
              </div>

              <h2 className="text-2xl font-black text-white mb-2">
                {activeAction.status === "Aprovado" ? "Confirmar Aprovação?" : "Rejeitar Alteração?"}
              </h2>
              
              <p className="text-sm text-slate-400 leading-relaxed">
                {activeAction.status === "Aprovado" 
                  ? `Você está prestes a validar a alteração proposta por ${activeAction.change.volunteerName}. Os dados reais do animal ${activeAction.change.animalName} serão atualizados imediatamente.`
                  : `Tem certeza que deseja descartar a proposta feita por ${activeAction.change.volunteerName}? Nenhuma mudança será aplicada na ficha do animal.`
                }
              </p>
            </div>

            <div className="p-5 border-t border-white/5 flex justify-center gap-3 bg-slate-950/50">
              <button 
                onClick={() => setApprovalModalOpen(false)}
                disabled={isProcessing}
                className="flex-1 px-6 py-3 font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              
              <button 
                onClick={handleConfirmAction}
                disabled={isProcessing}
                className={`flex-1 px-6 py-3 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 flex justify-center items-center gap-2 disabled:opacity-50 ${
                  activeAction.status === "Aprovado" ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20" : "bg-rose-600 hover:bg-rose-500 shadow-rose-600/20"
                }`}
              >
                {isProcessing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Processando...</>
                ) : (
                  <>
                    {activeAction.status === "Aprovado" ? "Sim, Aplicar" : "Sim, Rejeitar"}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}