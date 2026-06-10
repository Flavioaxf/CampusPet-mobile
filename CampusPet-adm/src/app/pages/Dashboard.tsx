import { GlassCard } from "../components/GlassCard";
import { Dog, AlertCircle, CheckCircle, DollarSign, FileBarChart, Clock, Inbox, Tag, UserPlus } from "lucide-react";
import { motion } from "motion/react";

// --- VARIANTES DE ANIMAÇÃO (Definidas fora para performance) ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 } // Escalonamento suave para evitar picos de CPU
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 30 }
  }
};

// --- DADOS DO DOMÍNIO (Conforme SRS v3.0 e UCM v4) ---
const kpis = [
  { title: "Animais Ativos", value: "127", icon: Dog, color: "text-blue-400", bgColor: "bg-blue-500/10" },
  { title: "Pendências de Aprovação", value: "8", icon: AlertCircle, color: "text-amber-400", bgColor: "bg-amber-500/10" },
  { title: "Ocorrências Abertas", value: "3", icon: AlertCircle, color: "text-rose-400", bgColor: "bg-rose-500/10" },
  { title: "Arrecadação do Mês", value: "R$ 8.450", icon: DollarSign, color: "text-emerald-400", bgColor: "bg-emerald-500/10" },
];

const pendingApprovals = [
  { id: 1, type: "Edição de Animal", animal: "Rex", volunteer: "Maria Santos", elapsed: "2h", urgent: false },
  { id: 2, type: "Status de Castração", animal: "Luna", volunteer: "Carlos Souza", elapsed: "5h", urgent: false },
  { id: 3, type: "Doação", animal: null, volunteer: "Ana Costa", elapsed: "1d", urgent: false },
  { id: 4, type: "Edição de Animal", animal: "Bob", volunteer: "Pedro Lima", elapsed: "3d 2h", urgent: true },
  { id: 5, type: "Registro de Óbito", animal: "Mel", volunteer: "Julia Rocha", elapsed: "4h", urgent: false },
];

const recentOccurrences = [
  { id: 1, type: "Animal Ferido", location: "Campus Central - Bloco A", volunteer: "Maria Santos", status: "Aberta" },
  { id: 2, type: "Ponto sem Água", location: "Campus Mossoró - Ponto 3", volunteer: "Carlos Souza", status: "Resolvida" },
  { id: 3, type: "Animal Agressivo", location: "Campus Natal - Área Verde", volunteer: "Ana Costa", status: "Aberta" },
];

// Ações exclusivas do perfil Gestor (SRS v3.0 - 2.2 / UCM v4 - 3)
const gestorActions = [
  { title: "Cadastrar Animal", icon: Dog, color: "bg-blue-600 hover:bg-blue-700" }, // UC-05
  { title: "Parear Smart Tag", icon: Tag, color: "bg-amber-600 hover:bg-amber-700" }, // UC-12
  { title: "Gerar Relatórios", icon: FileBarChart, color: "bg-purple-600 hover:bg-purple-700" }, // UC-22
  { title: "Convidar Voluntário", icon: UserPlus, color: "bg-emerald-600 hover:bg-emerald-700" }, // UC-04
];

export function Dashboard() {
  return (
    <motion.div 
      className="space-y-8 will-change-transform"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Cabeçalho Otimizado */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <motion.div variants={itemVariants}>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-slate-400">Visão geral do sistema CampusPet (Acesso Gestor)</p>
        </motion.div>
        
        <motion.div className="flex flex-wrap gap-3" variants={itemVariants}>
          {gestorActions.map((action) => (
             <button
               key={action.title}
               className={`px-4 py-2 rounded-lg ${action.color} transition-all duration-300 flex items-center gap-2 text-white text-sm font-medium hover:scale-105 active:scale-95 shadow-lg`}
             >
               <action.icon className="w-4 h-4" />
               <span className="hidden sm:inline">{action.title}</span>
             </button>
          ))}
        </motion.div>
      </div>

      {/* KPI Cards com Stagger */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => (
          <motion.div key={kpi.title} variants={itemVariants}>
            <GlassCard hover>
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${kpi.bgColor}`}>
                    <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">{kpi.value}</h3>
                <p className="text-sm text-slate-400">{kpi.title}</p>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pendências de Aprovação (RN-01) */}
        <motion.div variants={itemVariants}>
          <GlassCard>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Pendências de Aprovação</h2>
                <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium">
                  {pendingApprovals.length} itens
                </span>
              </div>
              
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
                {pendingApprovals.length > 0 ? (
                  pendingApprovals.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 rounded-lg bg-slate-800/40 border transition-all ${
                        item.urgent ? "border-amber-500/40 bg-amber-500/5 shadow-[0_0_15px_rgba(251,191,36,0.05)]" : "border-white/5"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-sm font-medium text-white">{item.type}</p>
                          {item.animal && <p className="text-xs text-slate-400 mt-1">Animal: {item.animal}</p>}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3" /> {item.elapsed}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <p className="text-xs text-slate-500 italic">Submetido por: {item.volunteer}</p>
                        <div className="flex gap-2">
                          <button className="px-3 py-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded transition-colors">
                            Aprovar
                          </button>
                          <button className="px-3 py-1.5 text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded transition-colors">
                            Rejeitar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-600">
                    <Inbox className="w-12 h-12 mb-3 opacity-20" />
                    <p className="text-sm italic">Nenhuma pendência para revisão</p>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Ocorrências Recentes (UC-20) */}
        <motion.div variants={itemVariants}>
          <GlassCard>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Ocorrências Recentes</h2>
                <button className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-wider">
                  Ver Histórico
                </button>
              </div>
              
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
                {recentOccurrences.length > 0 ? (
                  recentOccurrences.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-lg bg-slate-800/40 border border-white/5 hover:border-white/10 transition-all cursor-pointer group"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">{item.type}</p>
                          <p className="text-xs text-slate-400 mt-1">{item.location}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-tight ${
                          item.status === "Aberta" ? "bg-rose-500/20 text-rose-400" : "bg-emerald-500/20 text-emerald-400"
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">Relatado por: {item.volunteer}</p>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-600">
                    <CheckCircle className="w-12 h-12 mb-3 opacity-20" />
                    <p className="text-sm italic">Sem ocorrências críticas ativas</p>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}