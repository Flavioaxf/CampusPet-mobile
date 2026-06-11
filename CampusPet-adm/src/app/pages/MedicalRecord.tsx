import { useState, useEffect } from "react";
import { GlassCard } from "../components/GlassCard";
import { ArrowLeft, Plus, Syringe, Heart, DollarSign, FileText, Loader2, Check, AlertTriangle, Calendar, MapPin, User, CheckCircle2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { doc, getDoc, collection, onSnapshot, query, orderBy, where } from "firebase/firestore";
import { db } from "../../lib/firebase";

// --- INTERFACES ---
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

interface Vaccine {
  id: string;
  name: string;
  date: string;
  nextDose: string;
  status: string;
}

interface Treatment {
  id: string;
  name: string;
  dose: string;
  start: string;
  end: string;
}

interface WeightRecord {
  id: string;
  date: string;
  weight: number;
}

interface Expense {
  id: string;
  category: string;
  value: number;
  date: string;
  registeredBy: string;
}

interface Occurrence {
  id: string;
  tipo: string;
  localizacao: string;
  descricao: string;
  data: string;
  status: string;
  author: string;
}

const tabs = [
  { id: "health", label: "Saúde", icon: Syringe },
  { id: "occurrences", label: "Ocorrências", icon: AlertTriangle }, // 👇 Nova Aba Adicionada
  { id: "adoption", label: "Adoção", icon: Heart },
  { id: "expenses", label: "Despesas", icon: DollarSign },
  { id: "followup", label: "Follow-up", icon: FileText },
];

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
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("health");
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [loading, setLoading] = useState(true);

  // --- ESTADOS DO FIREBASE ---
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [weightHistory, setWeightHistory] = useState<WeightRecord[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [occurrences, setOccurrences] = useState<Occurrence[]>([]); // 👇 Estado de Ocorrências

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    // 1. Dados cadastrais do animal
    const fetchAnimal = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'animais', id));
        if (docSnap.exists()) {
          setAnimal({ id: docSnap.id, ...docSnap.data() } as Animal);
        }
      } catch (error) {
        console.error("Erro ao carregar prontuário:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnimal();

    // 2. Histórico de Vacinas
    const unsubVaccines = onSnapshot(collection(db, "animais", id, "vacinas"), (snap) => {
      setVaccines(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Vaccine[]);
    });

    // 3. Tratamentos Clínicos
    const unsubTreatments = onSnapshot(collection(db, "animais", id, "tratamentos"), (snap) => {
      setTreatments(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Treatment[]);
    });

    // 4. Evolução de Peso
    const qPeso = query(collection(db, "animais", id, "historico_peso"), orderBy("date", "asc"));
    const unsubWeight = onSnapshot(qPeso, (snap) => {
      setWeightHistory(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as WeightRecord[]);
    });

    // 5. Custos Financeiros
    const unsubExpenses = onSnapshot(collection(db, "animais", id, "despesas"), (snap) => {
      setExpenses(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Expense[]);
    });

    // 6. 👇 FILTRAGEM REAL: Buscar ocorrências globais vinculadas ao ID deste animal
    const qOcorrencias = query(
      collection(db, "denuncias"),
      where("animalId", "==", id)
    );
    const unsubOccurrences = onSnapshot(qOcorrencias, (snap) => {
      const dataList = snap.docs.map(doc => {
        const d = doc.data();
        return {
          id: doc.id,
          tipo: d.tipo || "Alerta de Campo",
          localizacao: d.localizacao || "Não informada",
          descricao: d.descricao || "",
          data: d.data || new Date().toISOString(),
          status: d.status || "Pendente",
          author: d.author || "Voluntário"
        };
      });
      // Ordenar por data mais recente
      dataList.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
      setOccurrences(dataList);
    });

    return () => {
      unsubVaccines();
      unsubTreatments();
      unsubWeight();
      unsubExpenses();
      unsubOccurrences();
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
        <p className="text-slate-400 font-bold">A carregar prontuário em tempo real...</p>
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
              {/* Status de Castração */}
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
                      <span className="text-sm text-slate-500 font-medium">Aguardando agendamento clínico</span>
                    </>
                  )}
                </div>
              </div>

              {/* Tabela de Vacinas */}
              <div>
                <h3 className="text-lg font-black text-white mb-4">Histórico de Vacinas</h3>
                {vaccines.length === 0 ? (
                  <p className="text-sm text-slate-500 bg-slate-900/20 p-4 rounded-xl border border-white/5">Nenhuma vacina registrada para este pet no banco de dados.</p>
                ) : (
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
                          {vaccines.map((vaccine) => (
                            <tr key={vaccine.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                              <td className="px-5 py-4 text-sm font-bold text-white">{vaccine.name}</td>
                              <td className="px-5 py-4 text-sm font-medium text-slate-400">{vaccine.date}</td>
                              <td className="px-5 py-4 text-sm font-medium text-slate-400">{vaccine.nextDose}</td>
                              <td className="px-5 py-4">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                  vaccine.status === "Em dia" || vaccine.status === "Aplicada"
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
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Histórico de Peso */}
                <div>
                  <h3 className="text-lg font-black text-white mb-4">Histórico de Peso</h3>
                  <div className="h-64 bg-slate-900/50 border border-white/5 rounded-2xl p-5">
                    {weightHistory.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-sm text-slate-500">Sem pesagens registradas para gerar o gráfico.</div>
                    ) : (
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
                    )}
                  </div>
                </div>

                {/* Tratamentos Ativos */}
                <div>
                  <h3 className="text-lg font-black text-white mb-4">Tratamentos Clínicos</h3>
                  {treatments.length === 0 ? (
                    <p className="text-sm text-slate-500 bg-slate-900/20 p-5 rounded-2xl border border-white/5">Nenhum tratamento clínico ativo registrado.</p>
                  ) : (
                    <div className="space-y-3">
                      {treatments.map((treatment) => (
                        <div key={treatment.id} className="p-5 rounded-2xl bg-slate-900/50 border border-white/5 hover:border-white/10 transition-colors">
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
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 👇 ABA DE OCORRÊNCIAS EXCLUSIVAS DO PET VINDAS DO FIREBASE */}
          {activeTab === "occurrences" && (
            <div className="space-y-4">
              <h3 className="text-lg font-black text-white mb-2">Histórico de Ocorrências Associadas</h3>
              
              {occurrences.length === 0 ? (
                <div className="text-center py-12 bg-slate-900/20 border border-white/5 rounded-2xl">
                  <AlertTriangle className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm font-medium">Nenhum alerta ou ocorrência registrado para este animal.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {occurrences.map((occ) => (
                    <div 
                      key={occ.id} 
                      className={`p-5 rounded-2xl border backdrop-blur-md bg-slate-900/40 transition-all ${
                        occ.status === "Pendente" || occ.status === "PENDENTE" 
                          ? "border-rose-500/20 bg-rose-500/[0.02]" 
                          : "border-white/5"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3 mb-3">
                        <div className="flex items-center gap-3.5">
                          <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                            occ.status === "Pendente" || occ.status === "PENDENTE"
                              ? "bg-rose-500/10 border-rose-500/20 text-rose-400"
                              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          }`}>
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-base">{occ.tipo}</h4>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
                              <User className="w-3 h-3 text-slate-600" /> Por: {occ.author}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 self-start sm:self-center">
                          <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(occ.data).toLocaleDateString("pt-BR", { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className={`px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest border rounded ${
                            occ.status === "Pendente" || occ.status === "PENDENTE"
                              ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                              : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          }`}>
                            {occ.status}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2.5 text-sm">
                        <p className="text-slate-300 leading-relaxed break-words">{occ.descricao}</p>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold bg-slate-950/40 w-fit px-3 py-1.5 rounded-lg border border-white/5">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Local: {occ.localizacao}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
                  ? `Confirmado! O ${animal.name} foi adotado com sucesso.` 
                  : `O ${animal.name} está sob guarda institucional do abrigo e apto a receber candidaturas.`}
              </p>
            </div>
          )}

          {activeTab === "expenses" && (
            <div>
              <div className="mb-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-6 rounded-2xl bg-blue-600/10 border border-blue-500/20 relative overflow-hidden">
                    <div className="absolute -right-4 -bottom-4 opacity-10"><DollarSign className="w-24 h-24" /></div>
                    <p className="text-xs font-black text-blue-400 mb-1 uppercase tracking-widest">Total Investido no Pet</p>
                    <p className="text-4xl font-black text-white">
                      R$ {expenses.reduce((sum, e) => sum + Number(e.value || 0), 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
              
              {expenses.length === 0 ? (
                <p className="text-sm text-slate-500 bg-slate-900/20 p-4 rounded-xl border border-white/5">Nenhum custo ou despesa associada a este animal.</p>
              ) : (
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
                        {expenses.map((expense) => (
                          <tr key={expense.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                            <td className="px-5 py-4">
                              <span className="px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold">
                                {expense.category}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-sm font-black text-white">R$ {Number(expense.value).toFixed(2)}</td>
                            <td className="px-5 py-4 text-sm font-medium text-slate-400">{expense.date}</td>
                            <td className="px-5 py-4 text-sm font-medium text-slate-400">{expense.registeredBy}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "followup" && (
            <div className="text-center py-16 bg-slate-900/30 rounded-3xl border border-white/5">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-5">
                <FileText className="w-10 h-10 text-slate-600" />
              </div>
              {animal.status === "Adotado" ? (
                <>
                   <h3 className="text-xl font-black text-white mb-2">Acompanhamento Pós-Adoção</h3>
                   <p className="text-slate-400 max-w-md mx-auto mb-6">Nenhum histórico de vistoria ou monitoramento lançado ainda.</p>
                   <button type="button" className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl border border-white/10 transition-all flex items-center gap-2 mx-auto">
                     <Plus className="w-4 h-4" /> Lançar Visita Técnica
                   </button>
                </>
              ) : (
                <>
                   <h3 className="text-xl font-black text-white mb-2">Área Bloqueada</h3>
                   <p className="text-slate-400 max-w-md mx-auto">
                     A linha do tempo de Follow-up só estará ativa quando o status do <strong>{animal.name}</strong> for mudado para <span className="text-blue-400 font-bold">"Adotado"</span>.
                   </p>
                </>
              )}
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}