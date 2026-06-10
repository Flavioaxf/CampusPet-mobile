import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { DollarSign, Download, Eye, Heart, Calendar, Filter, X, Loader2, BarChart3, ShieldCheck, MapPin, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// --- INTERFACES ---
interface ReportCard {
  id: string;
  title: string;
  description: string;
  icon: any;
  colorClass: string;
  headers: string[];
  data: string[][];
}

export function Reports() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);

  // Estados dos dados reais vindos do Firebase
  const [dbDonations, setDbDonations] = useState<any[]>([]);
  const [dbExpenses, setDbExpenses] = useState<any[]>([]);
  const [dbAnimals, setDbAnimals] = useState<any[]>([]);
  const [dbIncidents, setDbIncidents] = useState<any[]>([]);

  // Estados do Modal de Pré-visualização
  const [previewReport, setPreviewReport] = useState<ReportCard | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // 1. Carregar todos os dados reais do banco de dados de forma assíncrona
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [donationsSnap, expensesSnap, animalsSnap, incidentsSnap] = await Promise.all([
        getDocs(collection(db, "doacoes")),
        getDocs(collection(db, "despesas")),
        getDocs(collection(db, "animais")),
        getDocs(collection(db, "ocorrencias"))
      ]);

      setDbDonations(donationsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setDbExpenses(expensesSnap.docs.map(e => ({ id: e.id, ...e.data() })));
      setDbAnimals(animalsSnap.docs.map(a => ({ id: a.id, ...a.data() })));
      setDbIncidents(incidentsSnap.docs.map(i => ({ id: i.id, ...i.data() })));
    } catch (error) {
      console.error("Erro ao carregar dados dos relatórios:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // 2. Função auxiliar para validar o intervalo de datas selecionado pelo usuário
  const isWithinDateRange = (dateStr: string) => {
    if (!dateStr) return false;
    // Normaliza formatos caso venham invertidos do banco
    const targetDate = dateStr.includes("/") ? dateStr.split("/").reverse().join("-") : dateStr;
    
    if (startDate && targetDate < startDate) return false;
    if (endDate && targetDate > endDate) return false;
    return true;
  };

  // 3. Processamento e filtragem dinâmica dos dados em tempo real
  const filteredDonations = dbDonations.filter(d => !startDate && !endDate ? true : isWithinDateRange(d.date));
  const filteredExpenses = dbExpenses.filter(e => !startDate && !endDate ? true : isWithinDateRange(e.date));
  const filteredIncidents = dbIncidents.filter(i => !startDate && !endDate ? true : isWithinDateRange(i.date));

  // 4. Construção Dinâmica das Matrizes de Relatórios baseadas no Firebase
  const financeRows = [
    ...filteredDonations.map(d => [d.donor || "Anônimo", "Entrada", d.method || "PIX", `R$ ${Number(d.value || 0).toFixed(2).replace('.', ',')}`, d.date?.split('-').reverse().join('/') || "—"]),
    ...filteredExpenses.map(e => [e.description || "Gasto", "Saída", e.category || "Geral", `R$ ${Number(e.value || 0).toFixed(2).replace('.', ',')}`, e.date?.split('-').reverse().join('/') || "—"])
  ].sort((a, b) => b[4].localeCompare(a[4])); // Ordenação por data descendente

  const costsRows = filteredExpenses.map(e => [
    e.description || "Insumo/Serviço",
    e.category || "Geral",
    e.user || "Gestor",
    `R$ ${Number(e.value || 0).toFixed(2).replace('.', ',')}`,
    e.date?.split('-').reverse().join('/') || "—"
  ]);

  const incidentRows = filteredIncidents.map(i => [
    i.title || i.description || "Ocorrência",
    i.location || "Campus UERN",
    i.date?.split('-').reverse().join('/') || "—",
    i.severity || "Média"
  ]);

  // Agregações em tempo real para o Censo Demográfico
  const totalCachorros = dbAnimals.filter(a => a.type?.toLowerCase() === "cachorro" || a.especie?.toLowerCase() === "cachorro").length;
  const totalGatos = dbAnimals.filter(a => a.type?.toLowerCase() === "gato" || a.especie?.toLowerCase() === "gato").length;
  const totalCastrados = dbAnimals.filter(a => a.castrado === true || a.status?.toLowerCase().includes("castrado")).length;

  const censusRows = [
    ["População Mapeada", `${totalCachorros} cães`, `${totalGatos} gatos`, `${dbAnimals.length} ativos`],
    ["Status de Castração", `${totalCastrados} indivíduos`, `${dbAnimals.length - totalCastrados} pendentes`, `${totalCastrados} totais`],
    ["Acompanhamento Clínico", "100% monitorado", "UERN Mossoró", "Banco Firebase Ativo"]
  ];

  // Estrutura unificada de cards para renderização do Grid
  const reportCards: ReportCard[] = [
    {
      id: "finance",
      title: "Balanço Financeiro",
      description: "Entradas de doações e saídas de despesas consolidadas por período.",
      icon: DollarSign,
      colorClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      headers: ["Origem/Destino", "Fluxo", "Categoria", "Valor", "Data"],
      data: financeRows.length > 0 ? financeRows : [["Nenhum registro encontrado no período", "—", "—", "—", "—"]]
    },
    {
      id: "costs",
      title: "Custos Operacionais",
      description: "Detalhamento de notas de saídas e despesas com insumos clínicos ou alimentares.",
      icon: BarChart3,
      colorClass: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      headers: ["Insumo / Descrição", "Categoria", "Registrado Por", "Valor", "Data"],
      data: costsRows.length > 0 ? costsRows : [["Nenhum gasto computado no período", "—", "—", "—", "—"]]
    },
    {
      id: "incidents",
      title: "Ocorrências de Campo",
      description: "Relatório analítico de incidentes, resgates e pontos críticos mapeados.",
      icon: MapPin, // Ícone otimizado conforme solicitado
      colorClass: "text-cyan-400 bg-cyan-500/20 border-cyan-500/40 shadow-lg shadow-cyan-500/10 animate-pulse", // Destaque visual aumentado
      headers: ["Incidente / Alerta", "Localização (UERN)", "Data do Registro", "Gravidade"],
      data: incidentRows.length > 0 ? incidentRows : [["Nenhuma ocorrência mapeada no período", "—", "—", "—"]]
    },
    {
      id: "census",
      title: "Censo de Animais",
      description: "Distribuição demográfica da população de animais da universidade em tempo real.",
      icon: ShieldCheck,
      colorClass: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      headers: ["Mapeamento Indicador", "Métricas Cães", "Métricas Gatos", "Total Consolidado"],
      data: dbAnimals.length > 0 ? censusRows : [["Sem animais cadastrados na base", "—", "—", "—"]]
    }
  ];

  const handleApplyFilters = () => {
    setIsFiltering(true);
    setTimeout(() => setIsFiltering(false), 600);
  };

  // 5. Geração de PDF customizado com a identidade visual do CampusPet
  const handleDownloadPDF = (report: ReportCard) => {
    setIsDownloading(true);
    setTimeout(() => {
      const doc = new jsPDF();
      
      // Estilo Dark Mode Institucional
      doc.setFillColor(2, 6, 23); 
      doc.rect(0, 0, 210, 297, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text(report.title, 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(148, 163, 184); 
      doc.text(`CampusPet UERN — Relatório de Auditoria Gerencial`, 14, 27);
      
      const periodText = startDate && endDate ? `Período Filtrado: ${startDate.split('-').reverse().join('/')} até ${endDate.split('-').reverse().join('/')}` : "Período: Histórico Completo";
      doc.text(periodText, 14, 33);

      autoTable(doc, {
        startY: 40,
        head: [report.headers],
        body: report.data,
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' },
        bodyStyles: { fillColor: [30, 41, 59], textColor: [248, 250, 252], lineColor: [51, 65, 85] },
        alternateRowStyles: { fillColor: [15, 23, 42] },
      });

      doc.save(`CampusPet_${report.id}_Report.pdf`);
      setIsDownloading(false);
      setPreviewReport(null);
    }, 500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Relatórios e Balanços</h1>
        <p className="text-slate-400">Consolide os indicadores operacionais com extração em tempo real da base de dados.</p>
      </div>

      {/* FILTROS COM ÍCONES OTIMIZADOS */}
      <GlassCard>
        <div className="p-5 flex flex-col md:flex-row items-end gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Data Início</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-200 pointer-events-none" />
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-slate-900/50 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white text-sm outline-none focus:border-blue-500 transition-colors" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Data Fim</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-200 pointer-events-none" />
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-slate-900/50 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white text-sm outline-none focus:border-blue-500 transition-colors" />
              </div>
            </div>
          </div>
          <button onClick={handleApplyFilters} disabled={isFiltering || loading} className="w-full md:w-auto px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 border border-white/5 transition-all active:scale-95 disabled:opacity-50">
            {isFiltering ? <Loader2 className="w-4 h-4 animate-spin" /> : <Filter className="w-4 h-4" />}
            Filtrar Registros
          </button>
        </div>
      </GlassCard>

      {/* GRID DOS RELATÓRIOS CONECTADOS */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
          <p className="text-slate-400 font-medium">Compilando livros contábeis e censos de campo...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
          {reportCards.map((card) => {
            const IconComponent = card.icon;
            return (
              <GlassCard key={card.id}>
                <div className="p-6 flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${card.colorClass}`}>
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <div className="flex gap-1.5">
                        <button onClick={() => setPreviewReport(card)} className="p-2 bg-slate-900/50 hover:bg-blue-600/20 border border-white/5 rounded-lg text-slate-400 hover:text-blue-400 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDownloadPDF(card)} className="p-2 bg-slate-900/50 hover:bg-emerald-600/20 border border-white/5 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{card.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed mb-6">{card.description}</p>
                  </div>
                  
                  <button 
                    onClick={() => setPreviewReport(card)}
                    className="w-full py-3 bg-slate-800/60 hover:bg-blue-600 border border-white/5 hover:border-blue-500 text-white text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <Eye className="w-4 h-4" /> Gerar Pré-visualização
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* MODAL DE PRÉ-VISUALIZAÇÃO INTERATIVO */}
      {previewReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-4xl bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center bg-slate-950/50 shrink-0">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${previewReport.colorClass}`}>
                  <previewReport.icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white">{previewReport.title}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Valide a consistência das linhas extraídas antes de assinar o PDF.</p>
                </div>
              </div>
              <button onClick={() => setPreviewReport(null)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar bg-slate-950/20">
              <div className="overflow-hidden rounded-xl border border-white/5 bg-slate-900/40">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-950/60 border-b border-white/5">
                        {previewReport.headers.map((head, idx) => (
                          <th key={idx} className="px-5 py-3.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">{head}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewReport.data.map((row, rowIdx) => (
                        <tr key={rowIdx} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx} className={`px-5 py-4 text-sm font-medium ${cellIdx === 0 ? "text-white font-bold" : "text-slate-300"}`}>
                              {cell.includes("R$") ? <span className="text-emerald-400 font-bold">{cell}</span> : cell}
                              {cell === "Entrada" && <span className="text-emerald-400 font-bold">↑ {cell}</span>}
                              {cell === "Saída" && <span className="text-rose-400 font-bold">↓ {cell}</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-slate-950/50 shrink-0">
              <button onClick={() => setPreviewReport(null)} disabled={isDownloading} className="px-6 py-3 font-bold text-slate-400 hover:text-white bg-transparent rounded-xl transition-colors disabled:opacity-50">
                Fechar Janela
              </button>
              <button 
                onClick={() => handleDownloadPDF(previewReport)} 
                disabled={isDownloading} 
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
              >
                {isDownloading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Compilando...</>
                ) : (
                  <><Download className="w-4 h-4" /> Confirmar e Baixar PDF</>
                )}
              </button>
            </div>

          </motion.div>
        </div>
      )}

    </div>
  );
}