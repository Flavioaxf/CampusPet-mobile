import { GlassCard } from "../components/GlassCard";
import { FileText, Download, Calendar, Filter, FileBarChart, DollarSign, Heart, AlertCircle, Dog, ClipboardList } from "lucide-react";
import { motion } from "motion/react";

const reportTypes = [
  { id: 'fin', title: "Balanço Financeiro", desc: "Entradas e saídas por categoria e período.", icon: DollarSign, color: "text-emerald-400" },
  { id: 'costs', title: "Custos por Animal", desc: "Despesas detalhadas vinculadas a cada prontuário.", icon: FileBarChart, color: "text-blue-400" },
  { id: 'adopt', title: "Histórico de Adoções", desc: "Adoções realizadas e status de follow-up.", icon: Heart, color: "text-rose-400" },
  { id: 'occ', title: "Ocorrências", desc: "Relatório de incidentes por ponto e animal.", icon: AlertCircle, color: "text-amber-400" },
  { id: 'animals', title: "Censo de Animais", desc: "Distribuição por espécie, sexo e status.", icon: Dog, color: "text-purple-400" },
  { id: 'audit', title: "Log de Auditoria", desc: "Rastreabilidade de alterações no sistema.", icon: ClipboardList, color: "text-slate-400" },
];

export function Reports() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Relatórios Gerenciais</h1>
        <p className="text-slate-400">Geração de documentos consolidados (UC-22)</p>
      </div>

      {/* Filtros Globais (RF-22) */}
      <GlassCard>
        <div className="p-6">
          <div className="flex flex-col md:flex-row items-end gap-6">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Data Início
                </label>
                <input type="date" className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Data Fim
                </label>
                <input type="date" className="w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>
            <button className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center gap-2 transition-colors">
              <Filter className="w-4 h-4" /> Aplicar Filtros
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Grid de Tipos de Relatórios */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportTypes.map((report, index) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard hover>
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="p-3 bg-white/5 rounded-xl">
                    <report.icon className={`w-6 h-6 ${report.color}`} />
                  </div>
                  <div className="flex gap-2">
                    <button title="Exportar PDF" className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-rose-400 transition-colors">
                      <FileText className="w-5 h-5" />
                    </button>
                    <button title="Exportar CSV" className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors">
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{report.title}</h3>
                  <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                    {report.desc}
                  </p>
                </div>
                <button className="w-full py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 text-sm font-semibold rounded-lg transition-colors border border-blue-500/20">
                  Gerar Pré-visualização
                </button>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}