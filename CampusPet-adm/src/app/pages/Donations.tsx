import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { DollarSign, Download, Eye, Plus, Search, Users, CheckCircle2, X, Loader2, Calendar, Tag, FileCheck2, ChevronDown, CreditCard, Banknote, Hand, Cpu, Package } from "lucide-react";
import { motion } from "motion/react";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// --- INTERFACES ---
interface Donation {
  id: string;
  type: 'Financeira' | 'Material'; // 👇 Novo campo de tipo
  donor: string;
  value?: number; // Opcional (usado se financeira)
  itemDescription?: string; // Opcional (usado se material)
  destination: string;
  date: string;
  status: string;
  method?: string;
  source: string;
  createdBy?: string;
}

export function Donations() {
  const [searchQuery, setSearchQuery] = useState("");
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState<{title: string, message: string} | null>(null);
  
  const [donationTypeTab, setDonationTypeTab] = useState<'Financeira' | 'Material'>('Financeira'); // 👇 Controle da aba

  const [newDonation, setNewDonation] = useState({
    donor: "",
    value: "",
    itemDescription: "",
    destination: "Uso Geral / Livre",
    date: new Date().toISOString().split('T')[0],
    method: "Dinheiro (Espécie)"
  });

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'doacoes'));
      const loaded = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Donation[];
      loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setDonations(loaded);
    } catch (error) {
      console.error("Erro ao buscar doações:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleValueChange = (text: string) => {
    const validatedText = text.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1');
    setNewDonation({...newDonation, value: validatedText});
  };

  const handleSaveDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação dependendo do tipo
    if (donationTypeTab === 'Financeira' && (!newDonation.value || Number(newDonation.value) <= 0)) return;
    if (donationTypeTab === 'Material' && !newDonation.itemDescription.trim()) return;

    const gestorLogado = auth.currentUser?.email || "Sistema";

    try {
      const payload: any = {
        type: donationTypeTab,
        donor: newDonation.donor.trim() || "Anônimo",
        destination: newDonation.destination,
        date: newDonation.date,
        status: "Confirmado",
        source: "Manual",
        createdBy: gestorLogado 
      };

      if (donationTypeTab === 'Financeira') {
        payload.value = Number(newDonation.value);
        payload.method = newDonation.method;
      } else {
        payload.itemDescription = newDonation.itemDescription;
        payload.method = "Doação Física"; // Fixo para materiais
      }

      await addDoc(collection(db, 'doacoes'), payload);
      
      setIsDonationModalOpen(false);
      setNewDonation({
        donor: "", value: "", itemDescription: "", destination: "Uso Geral / Livre",
        date: new Date().toISOString().split('T')[0], method: "Dinheiro (Espécie)"
      });
      
      fetchDonations();
      setFeedbackModal({
        title: "Doação Registada",
        message: "A contribuição foi armazenada com sucesso no sistema."
      });
    } catch (error) {
      console.error("Erro ao registrar doação:", error);
    }
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    setTimeout(() => {
      const doc = new jsPDF();
      doc.setFillColor(2, 6, 23); 
      doc.rect(0, 0, 210, 297, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text("Balanço de Doações Recebidas", 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(148, 163, 184); 
      doc.text("Projeto Campus Pet - Gerado em " + new Date().toLocaleDateString('pt-BR'), 14, 28);

      const tableData = filteredDonations.map(d => [
        d.donor, 
        d.type === 'Material' ? `[Material] ${d.itemDescription}` : `R$ ${(d.value || 0).toFixed(2).replace('.', ',')}`, 
        d.destination, 
        d.method || "Físico",
        d.date.split('-').reverse().join('/'),
        d.createdBy || 'Sistema'
      ]);

      autoTable(doc, {
        startY: 35,
        head: [['Doador', 'Valor / Item', 'Destinação', 'Método', 'Data', 'Registado Por']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' }, 
        bodyStyles: { fillColor: [30, 41, 59], textColor: [248, 250, 252], lineColor: [51, 65, 85] }, 
        alternateRowStyles: { fillColor: [15, 23, 42] }, 
      });

      doc.save("Relatorio_Doacoes_CampusPet.pdf");
      setIsExporting(false);
    }, 800);
  };

  const filteredDonations = donations.filter(d => 
    (d.donor || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.destination || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.itemDescription || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Doações Recebidas</h1>
          <p className="text-slate-400">Gerencie e registre as entradas financeiras e auxílios do projeto.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExportPDF} disabled={isExporting} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl flex items-center gap-2 transition-all border border-white/5 disabled:opacity-50">
            {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            Exportar PDF
          </button>
          <button onClick={() => setIsDonationModalOpen(true)} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20 active:scale-95">
            <Plus className="w-5 h-5" /> Registrar Doação
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard>
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Fundo Total Caixa</p>
            <h3 className="text-3xl font-black text-white">
              {loading ? "..." : `R$ ${donations.reduce((sum, d) => sum + (d.value || 0), 0).toFixed(2).replace('.', ',')}`}
            </h3>
          </div>
        </GlassCard>
        
        <GlassCard>
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Registros de Apoio</p>
            <h3 className="text-3xl font-black text-white">{loading ? "..." : `${donations.length} depósitos`}</h3>
          </div>
        </GlassCard>

        {/* 👇 Card Atualizado: Itens Materiais */}
        <GlassCard>
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                <Package className="w-6 h-6" />
              </div>
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Itens Materiais (Ração, etc)</p>
            <h3 className="text-3xl font-black text-white">
              {loading ? "..." : `${donations.filter(d => d.type === 'Material').length} donativos`}
            </h3>
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <div className="p-5 border-b border-white/5 flex flex-col sm:flex-row items-center gap-4 justify-between">
          <h2 className="text-xl font-bold text-white">Histórico de Recebimentos</h2>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Buscar doador, item ou destinação..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-11 pr-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-white text-sm font-medium focus:outline-none focus:border-blue-500 transition-colors" />
          </div>
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
            <p className="text-slate-400 font-medium">A carregar livro de caixa...</p>
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-slate-900/50 border-b border-white/5">
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Doador</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Valor / Item</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Destinação</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Método</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Data</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Registado Por</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredDonations.map((donation) => (
                  <tr key={donation.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/5 flex items-center justify-center text-slate-400">
                          <UserIcon className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-white">{donation.donor}</span>
                      </div>
                    </td>
                    
                    {/* 👇 Coluna Dinâmica: Mostra Dinheiro ou Caixa (Material) */}
                    <td className="px-6 py-4">
                      {donation.type === 'Material' ? (
                        <span className="font-bold text-amber-400 flex items-center gap-1.5"><Package className="w-4 h-4"/> {donation.itemDescription}</span>
                      ) : (
                        <span className="font-black text-emerald-400">R$ {(donation.value || 0).toFixed(2).replace('.', ',')}</span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-sm font-bold text-slate-400">{donation.destination}</td>
                    
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold ${donation.type === 'Material' ? 'text-amber-400' : 'text-blue-400'}`}>
                        {donation.method || "Físico"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-slate-500">{donation.date.split('-').reverse().join('/')}</td>
                    
                    <td className="px-6 py-4 text-xs text-slate-500 font-mono truncate max-w-[120px]" title={donation.createdBy}>
                      {donation.createdBy || "Sistema"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setSelectedDonation(donation)} className="p-2.5 bg-slate-800 hover:bg-blue-600 border border-white/5 hover:border-blue-500 rounded-lg text-slate-400 hover:text-white transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Modal 1: Registrar Doação */}
      {isDonationModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-xl bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
            <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center bg-slate-950/50">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-3">
                    <FileCheck2 className="w-7 h-7 text-emerald-400" />
                    Registrar Recebimento
                </h2>
                <p className="text-sm text-slate-400 mt-1">Insira os dados da doação física ou financeira.</p>
              </div>
              <button onClick={() => setIsDonationModalOpen(false)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5"/>
              </button>
            </div>

            {/* 👇 Controle de Abas no Form */}
            <div className="flex border-b border-white/5 bg-slate-900/50 px-6">
              <button 
                onClick={() => setDonationTypeTab('Financeira')} 
                className={`py-3 px-4 font-bold text-sm border-b-2 transition-colors ${donationTypeTab === 'Financeira' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                Financeira (Dinheiro)
              </button>
              <button 
                onClick={() => setDonationTypeTab('Material')} 
                className={`py-3 px-4 font-bold text-sm border-b-2 transition-colors ${donationTypeTab === 'Material' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                Material (Ração, Medicamentos)
              </button>
            </div>
            
            <form onSubmit={handleSaveDonation} className="overflow-y-auto custom-scrollbar">
              <div className="p-6 md:p-8 space-y-6">
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome do Doador</label>
                  <div className="relative group">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 transition-colors" />
                    <input type="text" value={newDonation.donor} onChange={(e) => setNewDonation({...newDonation, donor: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all placeholder:text-slate-600" placeholder="Ex: Francisco Alencar ou Anônimo" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* 👇 Campo Alterna entre Valor e Descrição do Item */}
                  {donationTypeTab === 'Financeira' ? (
                    <div className="space-y-2 relative animate-in fade-in zoom-in-95">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Quantia (R$) *</label>
                      <div className="relative">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400 font-bold" />
                        <input required type="text" inputMode="decimal" value={newDonation.value} onChange={(e) => handleValueChange(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-black outline-none focus:border-emerald-500 transition-all placeholder:text-slate-600 text-lg" placeholder="0.00" />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 relative animate-in fade-in zoom-in-95">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Item Doado *</label>
                      <div className="relative">
                        <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400 font-bold" />
                        <input required type="text" value={newDonation.itemDescription} onChange={(e) => setNewDonation({...newDonation, itemDescription: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-bold outline-none focus:border-amber-500 transition-all placeholder:text-slate-600" placeholder="Ex: 15kg Ração Premier" />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 relative">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Data do Recebimento</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-200 z-10 pointer-events-none" />
                      <input type="date" value={newDonation.date} onChange={(e) => setNewDonation({...newDonation, date: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium outline-none focus:border-rose-500 transition-all cursor-pointer" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-2 relative">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Forma de Entrada</label>
                    {donationTypeTab === 'Financeira' ? (
                      <div className="relative">
                        {newDonation.method.includes("Espécie") ? <Banknote className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-400" /> : <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />}
                        <select value={newDonation.method} onChange={(e) => setNewDonation({...newDonation, method: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-10 py-3.5 text-white font-medium outline-none focus:border-blue-500 transition-all cursor-pointer appearance-none">
                          <option value="Dinheiro (Espécie)">Dinheiro (Espécie)</option>
                          <option value="PIX">PIX</option>
                          <option value="Cartão de Crédito">Cartão de Crédito</option>
                          <option value="Transferência Bancária">Transferência Bancária</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                      </div>
                    ) : (
                       <div className="relative">
                         <Hand className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400" />
                         <input disabled value="Entrega Física / Material" className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-slate-400 font-medium outline-none cursor-not-allowed" />
                       </div>
                    )}
                  </div>
                  
                  <div className="space-y-2 relative">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5">Finalidade / Destinação</label>
                    <div className="relative">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                      <select value={newDonation.destination} onChange={(e) => setNewDonation({...newDonation, destination: e.target.value})} className="w-full bg-slate-950/50 border border-white/10 rounded-xl pl-12 pr-10 py-3.5 text-white font-medium outline-none focus:border-purple-500 transition-all cursor-pointer appearance-none">
                        <option value="Uso Geral / Livre">Uso Geral / Livre</option>
                        <option value="Tratamento Específico">Tratamento Específico</option>
                        <option value="Ração e Nutrição">Ração e Nutrição</option>
                        <option value="Infraestrutura Abrigo">Infraestrutura Abrigo</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

              </div>
              <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-slate-950/50 mt-auto">
                <button type="button" onClick={() => setIsDonationModalOpen(false)} className="px-6 py-3 font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors">Cancelar</button>
                <button type="submit" className={`px-8 py-3 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all disabled:opacity-50 ${donationTypeTab === 'Financeira' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-amber-600 hover:bg-amber-500'}`}>
                  <CheckCircle2 className="w-5 h-5" /> Validar Registro
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal 2: Detalhes */}
      {selectedDonation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center bg-slate-950/50">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-3">
                    <UserIcon className="w-6 h-6 text-blue-400" /> Comprovante
                </h2>
                <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-widest">Código: #PET-{selectedDonation.id}F</p>
              </div>
              <button onClick={() => setSelectedDonation(null)} className="w-10 h-10 bg-white/5 hover:bg-rose-500 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 md:p-8 space-y-5">
              
              <div className="flex justify-between items-center p-4 bg-slate-950/60 rounded-xl border border-white/5">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{selectedDonation.type === 'Material' ? 'Item Doado' : 'Valor do Aporte'}</span>
                <span className={`text-xl font-black ${selectedDonation.type === 'Material' ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {selectedDonation.type === 'Material' ? selectedDonation.itemDescription : `R$ ${(selectedDonation.value || 0).toFixed(2).replace('.', ',')}`}
                </span>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-slate-500">Doador:</span><span className="text-white font-bold">{selectedDonation.donor}</span></div>
                <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-slate-500">Forma:</span><span className="text-blue-400 font-bold">{selectedDonation.method || "Físico"}</span></div>
                <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-slate-500">Destinação:</span><span className="text-white font-medium">{selectedDonation.destination}</span></div>
                <div className="flex justify-between border-b border-white/5 pb-2.5"><span className="text-slate-500">Data:</span><span className="text-white font-medium">{selectedDonation.date.split('-').reverse().join('/')}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Criado Por:</span><span className="text-white font-mono text-xs">{selectedDonation.createdBy || "Sistema"}</span></div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal 3: Feedback */}
      {feedbackModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-black text-white mb-2">{feedbackModal.title}</h2>
            <p className="text-sm font-medium text-slate-400 mb-6">{feedbackModal.message}</p>
            <button onClick={() => setFeedbackModal(null)} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all">Fechar Janela</button>
          </motion.div>
        </div>
      )}

    </div>
  );
}

function UserIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }