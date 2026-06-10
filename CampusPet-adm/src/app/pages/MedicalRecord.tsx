import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { ArrowLeft, Plus, Syringe, Heart, DollarSign, FileText, Loader2, Check } from "lucide-react";
import { Link, useParams } from "react-router";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

// --- INTERFACE DO ANIMAL ---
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
}

// --- DADOS INVENTADOS (MOCKS) PARA PREENCHER A INTERFACE ---
const weightHistory = [
  { date: "Jan", weight: 8.2 },
  { date: "Fev", weight: 8.5 },
  { date: "Mar", weight: 8.8 },
  { date: "Abr", weight: 9.1 },
];

const mockVaccines = [
  { name: "V10", date: "15/01/2026", nextDose: "15/01/2027", status: "Em dia" },
  { name: "Antirrábica", date: "20/01/2026", nextDose: "20/01/2027", status: "Em dia" },
  { name: "Giárdia", date: "10/02/2026", nextDose: "10/05/2026", status: "Próxima" },
];

const mockTreatments = [
  { name: "Antibiótico (Amoxicilina)", dose: "250mg - 2x/dia", start: "10/04/2026", end: "20/04/2026" },
  { name: "Anti-inflamatório", dose: "1 comp - 1x/dia", start: "10/04/2026", end: "15/04/2026" },
];

const mockExpenses = [
  { category: "Vacina", value: 80, date: "15/01/2026", registeredBy: "Maria Santos" },
  { category: "Consulta", value: 120, date: "10/04/2026", registeredBy: "Carlos Souza" },
  { category: "Medicamento", value: 45, date: "10/04/2026", registeredBy: "Carlos Souza" },
  { category: "Exame", value: 200, date: "05/03/2026", registeredBy: "Ana Costa" },
];

const tabs = [
  { id: "health", label: "Saúde", icon: Syringe },
  { id: "adoption", label: "Adoção", icon: Heart },
  { id: "expenses", label: "Despesas", icon: DollarSign },
  { id: "followup", label: "Follow-up", icon: FileText },
];

// --- FUNÇÃO PARA CORES DE STATUS ---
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

export function MedicalRecord() {
  const { id } = useParams(); // Captura o ID da URL
  const [activeTab, setActiveTab] = useState("health");
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [loading, setLoading] = useState(true);

  // Buscar os dados do animal específico no Firebase
  useEffect(() => {
    const fetchAnimal = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'animais', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setAnimal({ id: docSnap.id, ...docSnap.data() } as Animal);
        } else {
          console.error("Animal não encontrado na base de dados.");
        }
      } catch (error) {
        console.error("Erro ao carregar prontuário:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnimal();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
        <p className="text-slate-400 font-bold">A carregar prontuário...</p>
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-2xl font-black text-white mb-2">Animal não encontrado</h2>
        <p className="text-slate-400 mb-6">Este registo pode ter sido apagado ou o link está incorreto.</p>
        <Link to="/animais" className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all">
          Voltar para listagem
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <Link to="/animais" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors font-bold text-sm">
          <ArrowLeft className="w-4 h-4" />
          Voltar para listagem
        </Link>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-[2rem] bg-slate-800 overflow-hidden shrink-0 border border-white/5 shadow-xl">
              {animal.image ? (
                <img src={animal.image} alt={animal.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">🐾</div>
              )}
            </div>
            <div>
              <h1 className="text-4xl font-black text-white mb-2 tracking-tight">{animal.name}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-slate-400">
                <span>{animal.species} • {animal.sex} • {animal.ageGroup}</span>
                <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest border border-current/20 ${getStatusColor(animal.status)}`}>
                  {animal.status}
                </span>
                {animal.tag && <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-[10px] uppercase tracking-widest border border-purple-500/20">Tag: {animal.tag}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <GlassCard>
        <div className="border-b border-white/10">
          <div className="flex gap-2 p-2 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 md:p-8">
          {activeTab === "health" && (
            <div className="space-y-8">
              {/* Status de Castração (Vindo do Firebase) */}
              <div>
                <h3 className="text-lg font-black text-white mb-3">Status de Castração</h3>
                <div className="flex items-center gap-3">
                  {animal.castrado ? (
                    <>
                      <span className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold flex items-center gap-2">
                        <Check className="w-4 h-4" /> Castrado
                      </span>
                      <span className="text-sm text-slate-500 font-medium">Procedimento concluído</span>
                    </>
                  ) : (
                    <>
                      <span className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-bold">
                        Não Castrado
                      </span>
                      <span className="text-sm text-slate-500 font-medium">Aguardando agendamento</span>
                    </>
                  )}
                </div>
              </div>

              {/* Vacinas (Mock) */}
              <div>
                <h3 className="text-lg font-black text-white mb-4">Histórico de Vacinas</h3>
                <div className="overflow-hidden rounded-2xl border border-white/5 bg-slate-900/50">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-white/5 bg-white/5">
                          <th className="px-5 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Vacina</th>
                          <th className="px-5 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Aplicação</th>
                          <th className="px-5 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Próxima Dose</th>
                          <th className="px-5 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mockVaccines.map((vaccine, index) => (
                          <tr key={index} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                            <td className="px-5 py-4 text-sm font-bold text-white">{vaccine.name}</td>
                            <td className="px-5 py-4 text-sm font-medium text-slate-400">{vaccine.date}</td>
                            <td className="px-5 py-4 text-sm font-medium text-slate-400">{vaccine.nextDose}</td>
                            <td className="px-5 py-4">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                vaccine.status === "Em dia"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                              }`}>
                                {vaccine.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Histórico de Peso (Mock) */}
                <div>
                  <h3 className="text-lg font-black text-white mb-4">Histórico de Peso</h3>
                  <div className="h-64 bg-slate-900/50 border border-white/5 rounded-2xl p-5">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weightHistory}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}kg`} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontWeight: "bold" }}
                          itemStyle={{ color: "#3b82f6" }}
                        />
                        <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={3} dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Tratamentos Ativos (Mock) */}
                <div>
                  <h3 className="text-lg font-black text-white mb-4">Tratamentos Ativos</h3>
                  <div className="space-y-3">
                    {mockTreatments.map((treatment, index) => (
                      <div key={index} className="p-5 rounded-2xl bg-slate-900/50 border border-white/5 hover:border-white/10 transition-colors">
                        <h4 className="text-base font-bold text-white mb-1">{treatment.name}</h4>
                        <p className="text-sm font-medium text-blue-400 mb-2">{treatment.dose}</p>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                          <span>Início: {treatment.start}</span>
                          <span>•</span>
                          <span>Fim: {treatment.end}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "adoption" && (
            <div className="text-center py-16 bg-slate-900/30 rounded-3xl border border-white/5">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-5">
                <Heart className="w-10 h-10 text-slate-600" />
              </div>
              <h3 className="text-xl font-black text-white mb-2">Processo de Adoção</h3>
              <p className="text-slate-400 max-w-md mx-auto">
                {animal.status === "Adotado" 
                  ? `Parabéns! O ${animal.name} foi adotado. Verifique a aba de Follow-up para o acompanhamento.` 
                  : `O ${animal.name} ainda não tem um processo de adoção finalizado ou vinculado.`}
              </p>
            </div>
          )}

          {activeTab === "expenses" && (
            <div>
              <div className="mb-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-6 rounded-2xl bg-blue-600/10 border border-blue-500/20 relative overflow-hidden">
                    <div className="absolute -right-4 -bottom-4 opacity-10"><DollarSign className="w-24 h-24" /></div>
                    <p className="text-xs font-black text-blue-400 mb-1 uppercase tracking-widest">Total Investido</p>
                    <p className="text-4xl font-black text-white">
                      R$ {mockExpenses.reduce((sum, e) => sum + e.value, 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/5 bg-slate-900/50">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/5">
                        <th className="px-5 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Categoria</th>
                        <th className="px-5 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Valor</th>
                        <th className="px-5 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Data</th>
                        <th className="px-5 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Registrado por</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockExpenses.map((expense, index) => (
                        <tr key={index} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                          <td className="px-5 py-4">
                            <span className="px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold">
                              {expense.category}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-sm font-black text-white">R$ {expense.value.toFixed(2)}</td>
                          <td className="px-5 py-4 text-sm font-medium text-slate-400">{expense.date}</td>
                          <td className="px-5 py-4 text-sm font-medium text-slate-400">{expense.registeredBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* FOLLOW-UP CONDICIONAL */}
          {activeTab === "followup" && (
            <div className="text-center py-16 bg-slate-900/30 rounded-3xl border border-white/5">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-5">
                <FileText className="w-10 h-10 text-slate-600" />
              </div>
              
              {animal.status === "Adotado" ? (
                <>
                   <h3 className="text-xl font-black text-white mb-2">Acompanhamento Pós-Adoção</h3>
                   <p className="text-slate-400 max-w-md mx-auto mb-6">Nenhum registro de follow-up cadastrado para este adotante ainda.</p>
                   <button className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl border border-white/10 transition-all flex items-center gap-2 mx-auto">
                     <Plus className="w-4 h-4" /> Adicionar Relatório
                   </button>
                </>
              ) : (
                <>
                   <h3 className="text-xl font-black text-white mb-2">Área Restrita</h3>
                   <p className="text-slate-400 max-w-md mx-auto">
                     O recurso de Follow-up estará disponível apenas quando o status do <strong>{animal.name}</strong> for alterado para <span className="text-blue-400 font-bold">"Adotado"</span>.
                   </p>
                </>
              )}
            </div>
          )}
        </div>
      </GlassCard>

      {/* Floating Action Button */}
      <button className="fixed bottom-8 right-8 w-14 h-14 bg-blue-600 hover:bg-blue-500 border border-blue-400/30 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)] flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 z-40">
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}