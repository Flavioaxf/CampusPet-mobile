import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { Plus, Search, Trash2, Edit2, Loader2, X, DollarSign, Receipt, Tag, Calendar, Download, Hand, Cpu, PawPrint } from "lucide-react";
import { motion } from "motion/react";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// --- INTERFACES ---
interface Expense {
  id: string;
  description: string;
  category: string;
  value: number;
  date: string;
  user: string;
  source: string;
  animalId?: string; // 👇 Identificador do animal (se houver)
  animalName?: string; // 👇 Nome do animal para fácil leitura
}

export function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [animals, setAnimals] = useState<{id: string, name: string}[]>([]); // 👇 Estado para a lista de Animais
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);

  const [newExpense, setNewExpense] = useState({
    description: "",
    value: "",
    date: new Date().toISOString().split('T')[0],
    category: "Alimentação",
    animalId: "" // 👇 Novo campo no formulário
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Busca as Despesas
      const snap = await getDocs(collection(db, 'despesas'));
      const loaded = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Expense[];
      loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setExpenses(loaded);

      // 2. Busca os Animais para popular o Select
      const snapAnimais = await getDocs(collection(db, 'animais'));
      const loadedAnimais = snapAnimais.docs.map(d => ({ id: d.id, name: d.data().name || "Sem nome" }));
      loadedAnimais.sort((a, b) => a.name.localeCompare(b.name));
      setAnimals(loadedAnimais);

    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.value || Number(newExpense.value) <= 0) return;

    const gestorLogado = auth.currentUser?.email || "Sistema";
    setIsSubmitting(true);

    try {
      // Procura o nome do animal selecionado para guardar por extenso
      const animalName = newExpense.animalId ? animals.find(a => a.id === newExpense.animalId)?.name : null;

      // 1. Adiciona no Livro de Caixa Geral
      await addDoc(collection(db, 'despesas'), {
        description: newExpense.description,
        value: Number(newExpense.value),
        date: newExpense.date,
        category: newExpense.category,
        user: gestorLogado, 
        source: "Manual",
        animalId: newExpense.animalId || null,
        animalName: animalName || null
      });
      
      // 👇 2. SE UM ANIMAL FOI SELECIONADO, INJETA NO PRONTUÁRIO DELE!
      if (newExpense.animalId) {
        await addDoc(collection(db, 'animais', newExpense.animalId, 'despesas'), {
          description: newExpense.description, // Útil para constar na ficha
          category: newExpense.category,
          value: Number(newExpense.value),
          date: newExpense.date,
          registeredBy: gestorLogado
        });
      }

      setIsModalOpen(false);
      setNewExpense({ description: "", value: "", date: new Date().toISOString().split('T')[0], category: "Alimentação", animalId: "" });
      fetchData();
    } catch (error) {
      console.error("Erro ao salvar:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!expenseToDelete) return;
    try {
      await deleteDoc(doc(db, 'despesas', expenseToDelete));
      setDeleteModalOpen(false);
      setExpenseToDelete(null);
      fetchData();
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFillColor(2, 6, 23); 
    doc.rect(0, 0, 210, 297, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("Relatório de Despesas", 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184); 
    doc.text("Projeto Campus Pet - Gerado em " + new Date().toLocaleDateString('pt-BR'), 14, 28);

    const tableData = filteredExpenses.map(e => [
      e.animalName ? `${e.description} (${e.animalName})` : e.description, 
      e.category, 
      `R$ ${e.value.toFixed(2).replace('.', ',')}`, 
      e.date.split('-').reverse().join('/'),
      e.user || 'Sistema'
    ]);

    autoTable(doc, {
      startY: 35,
      head: [['Descrição', 'Categoria', 'Valor', 'Data', 'Registado Por']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' }, 
      bodyStyles: { fillColor: [30, 41, 59], textColor: [248, 250, 252], lineColor: [51, 65, 85] }, 
      alternateRowStyles: { fillColor: [15, 23, 42] }, 
    });

    doc.save("Relatorio_Despesas_CampusPet.pdf");
  };

  const filteredExpenses = expenses.filter(e => 
    e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (e.animalName && e.animalName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Despesas</h1>
          <p className="text-slate-400">Controle de saídas financeiras do abrigo.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExportPDF} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl flex items-center gap-2 transition-all border border-white/5">
            <Download className="w-5 h-5" /> Exportar PDF
          </button>
          <button onClick={() => setIsModalOpen(true)} className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-rose-600/20 active:scale-95">
            <Plus className="w-5 h-5" /> Registrar Despesa
          </button>
        </div>
      </div>

      <GlassCard>
        <div className="p-5 border-b border-white/5 flex items-center gap-4">
          <Search className="w-5 h-5 text-slate-400" />
          <input type="text" placeholder="Buscar por descrição, categoria ou animal..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-transparent border-none text-white text-sm font-medium focus:outline-none placeholder:text-slate-500" />
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
            <p className="text-slate-400 font-medium">A sincronizar gastos...</p>
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-slate-900/50 border-b border-white/5">
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Descrição</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Categoria</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Valor</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Data</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Origem</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Registado Por</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((expense) => (
                  <tr key={expense.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-bold text-white block">{expense.description}</span>
                      {/* 👇 Mostra o animal se estiver associado a um */}
                      {expense.animalName && (
                        <span className="text-[10px] text-blue-400 font-bold flex items-center gap-1 mt-1.5 bg-blue-500/10 w-fit px-2 py-0.5 rounded border border-blue-500/20">
                          <PawPrint className="w-3 h-3" /> Associado a: {expense.animalName}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-rose-400">R$ {expense.value.toFixed(2).replace('.', ',')}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-400">{expense.date.split('-').reverse().join('/')}</td>
                    
                    <td className="px-6 py-4">
                      {expense.source === "Manual" ? (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-800 border border-white/5 px-2.5 py-1 rounded-md w-fit">
                          <Hand className="w-3.5 h-3.5" /> Manual
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md w-fit">
                          <Cpu className="w-3.5 h-3.5" /> Open Finance
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 font-mono truncate max-w-[120px]" title={expense.user}>
                      {expense.user || "Sistema"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setExpenseToDelete(expense.id); setDeleteModalOpen(true); }} className="p-2.5 bg-slate-800 hover:bg-rose-600/20 border border-white/5 hover:border-rose-500/30 rounded-lg text-slate-400 hover:text-rose-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredExpenses.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-slate-500 font-medium">Nenhuma despesa registrada no sistema.</p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Modal 1: Registrar Despesa */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center bg-slate-950/50">
              <div>
                <h2 className="text-2xl font-black text-white">Registrar Despesa</h2>
                <p className="text-sm text-slate-400 mt-1">O registo receberá a etiqueta de lançamento manual.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5"/>
              </button>
            </div>
            
            <form onSubmit={handleSaveExpense}>
              <div className="p-6 md:p-8 space-y-6">
                
                {/* 👇 NOVO: CAMPO DE ANIMAL ASSOCIADO */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Animal Associado (Opcional)</label>
                  <div className="relative group">
                    <PawPrint className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors pointer-events-none" />
                    <select value={newExpense.animalId} onChange={(e) => setNewExpense({...newExpense, animalId: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-10 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all cursor-pointer appearance-none">
                      <option value="">Nenhum (Despesa Geral / Abrigo)</option>
                      {animals.map(a => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Descrição</label>
                  <div className="relative group">
                    <Receipt className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-rose-400 transition-colors" />
                    <input required type="text" value={newExpense.description} onChange={(e) => setNewExpense({...newExpense, description: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-rose-500 transition-all" placeholder="Ex: Compra de medicamentos, Cirurgia..." />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Valor (R$)</label>
                    <div className="relative group">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400 transition-colors" />
                      <input required type="text" inputMode="decimal" value={newExpense.value} onChange={(e) => setNewExpense({...newExpense, value: e.target.value.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1')})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-black text-lg outline-none focus:border-rose-500 transition-all" placeholder="0.00" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Data</label>
                    <div className="relative group">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-rose-400 transition-colors pointer-events-none" />
                      <input required type="date" value={newExpense.date} onChange={(e) => setNewExpense({...newExpense, date: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-slate-300 font-medium outline-none focus:border-rose-500 transition-all cursor-pointer" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Categoria</label>
                  <div className="relative group">
                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-400 transition-colors pointer-events-none" />
                    <select value={newExpense.category} onChange={(e) => setNewExpense({...newExpense, category: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-10 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all cursor-pointer appearance-none">
                      <option>Alimentação</option>
                      <option>Saúde e Clínica</option>
                      <option>Manutenção Estrutural</option>
                      <option>Operacional</option>
                    </select>
                  </div>
                </div>

              </div>
              <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-slate-950/50">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 font-bold text-slate-400 hover:text-white transition-colors">Cancelar</button>
                <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl flex items-center gap-2 transition-all disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Salvar Despesa
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal 2: Confirmação de Exclusão */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl p-6 text-center">
            <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-500/20"><Trash2 className="w-8 h-8 text-rose-500" /></div>
            <h2 className="text-2xl font-black text-white mb-2">Excluir Registro?</h2>
            <p className="text-sm text-slate-400 mb-6">Tem a certeza que deseja excluir esta despesa? Este registo será removido permanentemente do livro de caixa.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteModalOpen(false)} className="flex-1 py-3 bg-slate-800 text-white font-bold rounded-xl">Cancelar</button>
              <button onClick={confirmDelete} className="flex-1 py-3 bg-rose-600 text-white font-bold rounded-xl flex justify-center items-center gap-2"><Trash2 className="w-4 h-4" /> Excluir</button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}