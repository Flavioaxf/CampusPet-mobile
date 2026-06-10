import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { DollarSign, TrendingUp, TrendingDown, Clock, ShieldAlert, ArrowRight, Loader2, Activity, Heart, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { collection, getDocs, limit, query, orderBy } from "firebase/firestore";
import { db } from "../../lib/firebase";

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  
  // Estado centralizado para os dados do Dashboard
  const [metrics, setMetrics] = useState({
    income: 0,
    expenses: 0,
    balance: 0,
    totalAnimals: 0,
    dogsCount: 0,
    catsCount: 0,
    pendingApprovals: 0,
    recentAlerts: [] as any[]
  });

  // Carregar todos os dados vitais do Firebase
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Consultas simultâneas para máxima performance
      const [donationsSnap, expensesSnap, animalsSnap, approvalsSnap, alertsSnap] = await Promise.all([
        getDocs(collection(db, "doacoes")),
        getDocs(collection(db, "despesas")),
        getDocs(collection(db, "animais")),
        getDocs(collection(db, "pendencias")),
        getDocs(query(collection(db, "ocorrencias"), orderBy("date", "desc"), limit(4))) // Pega apenas os 4 alertas mais recentes
      ]);

      // 1. Cálculos Financeiros
      const totalIncome = donationsSnap.docs.reduce((sum, doc) => sum + (Number(doc.data().value) || 0), 0);
      const totalExpenses = expensesSnap.docs.reduce((sum, doc) => sum + (Number(doc.data().value) || 0), 0);
      const currentBalance = totalIncome - totalExpenses;

      // 2. Cálculos Demográficos
      const animalsData = animalsSnap.docs.map(doc => doc.data());
      const dogs = animalsData.filter(a => a.type?.toLowerCase() === "cachorro" || a.especie?.toLowerCase() === "cachorro").length;
      const cats = animalsData.filter(a => a.type?.toLowerCase() === "gato" || a.especie?.toLowerCase() === "gato").length;

      // 3. Atualizar Estado
      setMetrics({
        income: totalIncome,
        expenses: totalExpenses,
        balance: currentBalance,
        totalAnimals: animalsSnap.size,
        dogsCount: dogs,
        catsCount: cats,
        pendingApprovals: approvalsSnap.size,
        recentAlerts: alertsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      });

    } catch (error) {
      console.error("Erro ao sincronizar dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Variáveis para as barras de progresso visuais (CSS)
  const totalFinancialMovement = metrics.income + metrics.expenses;
  const incomePercent = totalFinancialMovement > 0 ? (metrics.income / totalFinancialMovement) * 100 : 50;
  const expensePercent = totalFinancialMovement > 0 ? (metrics.expenses / totalFinancialMovement) * 100 : 50;

  const dogPercent = metrics.totalAnimals > 0 ? (metrics.dogsCount / metrics.totalAnimals) * 100 : 50;
  const catPercent = metrics.totalAnimals > 0 ? (metrics.catsCount / metrics.totalAnimals) * 100 : 50;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* --- CABEÇALHO --- */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Visão Geral</h1>
          <p className="text-slate-400">Bem-vindo ao centro de comando do CampusPet.</p>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Status do Sistema</p>
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Sincronizado
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
          <p className="text-slate-400 font-medium">Analisando base de dados do campus...</p>
        </div>
      ) : (
        <>
          {/* --- INDICADORES PRINCIPAIS (KPIs) --- */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* KPI 1: Saldo */}
            <GlassCard>
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  {metrics.balance >= 0 ? (
                    <span className="flex items-center gap-1 text-emerald-400 text-xs font-bold bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20"><TrendingUp className="w-3 h-3" /> Positivo</span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-400 text-xs font-bold bg-rose-500/10 px-2 py-1 rounded-md border border-rose-500/20"><TrendingDown className="w-3 h-3" /> Negativo</span>
                  )}
                </div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Saldo em Caixa</p>
                <h3 className="text-3xl font-black text-white">R$ {metrics.balance.toFixed(2).replace('.', ',')}</h3>
              </div>
            </GlassCard>

            {/* KPI 2: Animais */}
            <GlassCard>
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                    <Heart className="w-6 h-6" />
                  </div>
                </div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">População Assistida</p>
                <h3 className="text-3xl font-black text-white">{metrics.totalAnimals} animais</h3>
              </div>
            </GlassCard>

            {/* KPI 3: Pendências */}
            <GlassCard>
              <div className="p-6 relative overflow-hidden">
                <div className="flex items-start justify-between mb-4 relative z-10">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${metrics.pendingApprovals > 0 ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-slate-800 border-white/5 text-slate-400'}`}>
                    <Clock className="w-6 h-6" />
                  </div>
                  {metrics.pendingApprovals > 0 && (
                     <span className="flex items-center gap-1 text-amber-400 text-xs font-bold bg-amber-500/10 px-2 py-1 rounded-md border border-amber-500/20 animate-pulse">Ação Necessária</span>
                  )}
                </div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 relative z-10">Aprovações Pendentes</p>
                <h3 className="text-3xl font-black text-white relative z-10">{metrics.pendingApprovals} aguardando</h3>
                
                {/* Efeito visual se houver pendências */}
                {metrics.pendingApprovals > 0 && (
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl"></div>
                )}
              </div>
            </GlassCard>
          </div>

          {/* --- ÁREA DE GRÁFICOS VISUAIS (CSS) --- */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Resumo Financeiro */}
            <GlassCard>
              <div className="p-6 h-full flex flex-col justify-center">
                <h2 className="text-lg font-bold text-white mb-6">Balanço de Movimentação</h2>
                
                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between text-sm font-bold mb-2">
                      <span className="text-emerald-400">Receitas (Entradas)</span>
                      <span className="text-white">R$ {metrics.income.toFixed(2).replace('.', ',')}</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-3 border border-white/5 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${incomePercent}%` }} transition={{ duration: 1, ease: "easeOut" }} className="bg-emerald-500 h-full rounded-full"></motion.div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm font-bold mb-2">
                      <span className="text-rose-400">Custos (Saídas)</span>
                      <span className="text-white">R$ {metrics.expenses.toFixed(2).replace('.', ',')}</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-3 border border-white/5 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${expensePercent}%` }} transition={{ duration: 1, ease: "easeOut", delay: 0.2 }} className="bg-rose-500 h-full rounded-full"></motion.div>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Resumo Demográfico */}
            <GlassCard>
              <div className="p-6 h-full flex flex-col justify-center">
                <h2 className="text-lg font-bold text-white mb-6">Demografia do Campus</h2>
                
                <div className="flex items-end gap-4 h-32 mb-4">
                  {/* Barra Cães */}
                  <div className="flex-1 flex flex-col justify-end items-center gap-2 h-full group">
                    <span className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">{metrics.dogsCount}</span>
                    <motion.div initial={{ height: 0 }} animate={{ height: `${dogPercent}%` }} transition={{ duration: 1, ease: "easeOut" }} className="w-full max-w-[60px] bg-blue-600 rounded-t-lg border-x border-t border-blue-500/50"></motion.div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Cães</span>
                  </div>

                  {/* Barra Gatos */}
                  <div className="flex-1 flex flex-col justify-end items-center gap-2 h-full group">
                    <span className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">{metrics.catsCount}</span>
                    <motion.div initial={{ height: 0 }} animate={{ height: `${catPercent}%` }} transition={{ duration: 1, ease: "easeOut", delay: 0.2 }} className="w-full max-w-[60px] bg-purple-600 rounded-t-lg border-x border-t border-purple-500/50"></motion.div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Gatos</span>
                  </div>
                </div>
              </div>
            </GlassCard>

          </div>

          {/* --- OCORRÊNCIAS RECENTES DE CAMPO --- */}
          <GlassCard>
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Últimas Ocorrências Registradas</h2>
                <p className="text-xs text-slate-400 mt-1">Alertas enviados pelos cuidadores através do aplicativo móvel.</p>
              </div>
              <a href="/mapa" className="hidden sm:flex px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg items-center gap-2 transition-colors text-sm">
                Ver no Mapa <ArrowRight className="w-4 h-4" />
              </a>
            </div>
            
            <div className="p-2">
              {metrics.recentAlerts.length > 0 ? (
                <div className="flex flex-col">
                  {metrics.recentAlerts.map((alert, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 hover:bg-white/5 rounded-xl transition-colors border-b border-white/5 last:border-0">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          alert.severity?.includes("Alta") || alert.severity?.includes("Emergência") ? "bg-rose-500/10 text-rose-400" : 
                          alert.severity?.includes("Média") ? "bg-amber-500/10 text-amber-400" : "bg-blue-500/10 text-blue-400"
                        }`}>
                          <ShieldAlert className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{alert.title || alert.description || "Alerta de Campo"}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-slate-400 flex items-center gap-1"><Activity className="w-3 h-3" /> {alert.location || "Campus UERN"}</span>
                            <span className="text-slate-600 text-xs">•</span>
                            <span className="text-xs text-slate-500">{alert.date?.split('-').reverse().join('/') || "Data não registrada"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-10 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500/50 mx-auto mb-3" />
                  <p className="text-slate-400 font-medium text-sm">Nenhuma ocorrência ou alerta crítico no momento.</p>
                  <p className="text-slate-500 text-xs mt-1">O campus está seguro.</p>
                </div>
              )}
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}