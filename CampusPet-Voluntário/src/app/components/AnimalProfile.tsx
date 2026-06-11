import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Plus, Syringe, Weight,
  Stethoscope, Heart, DollarSign, ClipboardList,
  PawPrint, Loader2, AlertCircle, CheckCircle2,
  Clock, X, Calendar, Edit2,
  User, MapPin, Send
} from "lucide-react";
import { doc, getDoc, collection, getDocs, addDoc, updateDoc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Animal {
  id: string;
  name: string;
  species: string;
  sex: string;
  ageGroup: string;
  coat?: string;
  status: string;
  image?: string;
  gallery?: string[];
  description?: string;
  location?: string;
  weight?: number;
  castrado?: boolean;
  microchipado?: boolean;
  vacinado?: boolean;
  vermifugado?: boolean;
}

interface Vaccine {
  id?: string;
  name: string;
  nome?: string;
  date: string;
  dataAplicacao?: any;
  next: string;
  dataProximaDose?: any;
}

interface Treatment {
  id?: string;
  name: string;
  period: string;
  periodType?: string;
  periodQty?: number;
  status: string;
  startDate?: string;
  proximaDose?: string;
  historicoAplicacoes?: string[];
}

interface Expense {
  id?: string;
  description: string;
  amount: string;
  date: string;
  category?: string;
}

interface FollowUp {
  id?: string;
  note: string;
  date: string;
  author?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
  "Para Adoção":          { label: "Para Adoção",  color: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400", dot: "bg-emerald-500" },
  "Para adoção":          { label: "Para Adoção",  color: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400", dot: "bg-emerald-500" },
  "para adoção":          { label: "Para Adoção",  color: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400", dot: "bg-emerald-500" },
  "Em cuidado":           { label: "Em Cuidado",   color: "bg-blue-500/15 border-blue-500/30 text-blue-400",          dot: "bg-blue-500"   },
  "em cuidado":           { label: "Em Cuidado",   color: "bg-blue-500/15 border-blue-500/30 text-blue-400",          dot: "bg-blue-500"   },
  "Em tratamento grave":  { label: "Trat. Grave",  color: "bg-rose-500/15 border-rose-500/30 text-rose-400",          dot: "bg-rose-500"   },
  "Adotado":              { label: "Adotado",       color: "bg-slate-500/15 border-slate-500/30 text-slate-400",       dot: "bg-slate-500"  },
  "adotado":              { label: "Adotado",       color: "bg-slate-500/15 border-slate-500/30 text-slate-400",       dot: "bg-slate-500"  },
};

function getStatusConfig(status: string) {
  return (
    STATUS_CONFIG[status] ??
    STATUS_CONFIG[status?.toLowerCase()] ??
    { label: status ?? "—", color: "bg-slate-500/15 border-slate-500/30 text-slate-400", dot: "bg-slate-500" }
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg = getStatusConfig(status);
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${cfg.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function SectionHeader({ title, icon: Icon, onAdd }: { title: string; icon: React.ElementType; onAdd?: () => void }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
        <Icon className="w-4 h-4 text-blue-500" />
        {title}
      </h2>
      {onAdd && (
        <button
          onClick={onAdd}
          className="w-8 h-8 bg-blue-600/15 hover:bg-blue-600/30 border border-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-4 ${className}`}>
      {children}
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <Card className="text-center py-8">
      <p className="text-slate-500 text-sm">{label}</p>
    </Card>
  );
}

function BottomSheet({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[999] flex items-end" style={{ backgroundColor: "rgba(2,6,23,0.7)", backdropFilter: "blur(8px)" }} onClick={onClose}>
      <div
        className="w-full max-w-[390px] mx-auto bg-slate-900 border-t border-white/10 rounded-t-[1.5rem] p-6 pb-10 max-h-[85vh] overflow-y-auto custom-scrollbar"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto mb-5" />
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-black text-white">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── ABA: SAÚDE ───────────────────────────────────────────────────────────────

// ─── HELPER FUNCTIONS PARA TRATAMENTO ─────────────────────────────────────────

const getInitialBaseDate = (startDateStr: string): string => {
  if (!startDateStr) return new Date().toISOString();
  const parts = startDateStr.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const d = new Date();
    d.setFullYear(year, month, day);
    return d.toISOString();
  }
  return new Date().toISOString();
};

const calculateNextDose = (baseDateStr: string, periodType: string, periodQty: number): string => {
  const date = new Date(baseDateStr);
  if (isNaN(date.getTime())) return new Date().toISOString();

  switch (periodType) {
    case "Hora":
      date.setHours(date.getHours() + periodQty);
      break;
    case "Diário":
      date.setDate(date.getDate() + periodQty);
      break;
    case "Semanal":
      date.setDate(date.getDate() + periodQty * 7);
      break;
    case "Mensal":
      date.setMonth(date.getMonth() + periodQty);
      break;
    default:
      date.setDate(date.getDate() + 1);
      break;
  }
  return date.toISOString();
};

const formatDateTime = (isoString?: string) => {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatPeriod = (type: string, qty: number): string => {
  const label = type === "Hora" ? "hora" : type === "Diário" ? "dia" : type === "Semanal" ? "semana" : "mês";
  const plural = type === "Hora" ? "horas" : type === "Diário" ? "dias" : type === "Semanal" ? "semanas" : "meses";
  return `A cada ${qty} ${qty > 1 ? plural : label}`;
};

const parseDateString = (val: any): string => {
  if (!val) return "Não agendada";
  let date: Date;
  if (val instanceof Date) {
    date = val;
  } else if (typeof val.toDate === "function") {
    date = val.toDate();
  } else if (typeof val === "object" && typeof val.seconds === "number") {
    date = new Date(val.seconds * 1000);
  } else {
    date = new Date(val);
  }
  
  if (isNaN(date.getTime())) return "Não agendada";
  
  return date.toLocaleDateString("pt-BR");
};

// ─── ABA: SAÚDE ───────────────────────────────────────────────────────────────

function HealthTab({ animalId, animal }: { animalId: string; animal: Animal }) {
  const [vaccines, setVaccines]     = useState<Vaccine[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading]       = useState(true);
  const [sheet, setSheet] = useState<"vaccine" | "treatment" | null>(null);
  const [vForm, setVForm] = useState({ name: "", date: "", next: "" });
  const [tForm, setTForm] = useState({ name: "", periodType: "Diário", periodQty: 1, startDate: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [vSnap, tSnap] = await Promise.all([
          getDocs(collection(db, "animais", animalId, "vacinas")),
          getDocs(collection(db, "animais", animalId, "tratamentos")),
        ]);
        setVaccines(vSnap.docs.map(d => ({ id: d.id, ...d.data() } as Vaccine)));
        setTreatments(tSnap.docs.map(d => ({ id: d.id, ...d.data() } as Treatment)));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [animalId]);

  const saveVaccine = async () => {
    if (!vForm.name || !vForm.date) return;
    setSaving(true);
    try {
      const vaccineData = {
        name: vForm.name,
        nome: vForm.name,
        date: vForm.date,
        dataAplicacao: vForm.date,
        next: vForm.next || null,
        dataProximaDose: vForm.next || null,
        status: "Em dia"
      };
      const ref = await addDoc(collection(db, "animais", animalId, "vacinas"), vaccineData);
      setVaccines(v => [...v, { id: ref.id, ...vaccineData }]);
      setVForm({ name: "", date: "", next: "" });
      setSheet(null);
    } finally { setSaving(false); }
  };

  const saveTreatment = async () => {
    if (!tForm.name || !tForm.periodQty) return;
    setSaving(true);
    try {
      const periodString = formatPeriod(tForm.periodType, Number(tForm.periodQty));
      const baseDate = getInitialBaseDate(tForm.startDate);
      const initialNextDose = calculateNextDose(baseDate, tForm.periodType, Number(tForm.periodQty));

      const data = {
        name: tForm.name,
        periodType: tForm.periodType,
        periodQty: Number(tForm.periodQty),
        period: periodString,
        startDate: tForm.startDate || new Date().toISOString().split('T')[0],
        status: "Em andamento",
        historicoAplicacoes: [],
        proximaDose: initialNextDose
      };
      const ref = await addDoc(collection(db, "animais", animalId, "tratamentos"), data);
      setTreatments(t => [...t, { id: ref.id, ...data }]);
      setTForm({ name: "", periodType: "Diário", periodQty: 1, startDate: "" });
      setSheet(null);
    } finally { setSaving(false); }
  };

  const handleRegisterDose = async (t: Treatment) => {
    if (!t.id) return;
    try {
      const nowStr = new Date().toISOString();
      const currentHistory = t.historicoAplicacoes || [];
      const updatedHistory = [...currentHistory, nowStr];
      
      const type = t.periodType || "Diário";
      const qty = t.periodQty || 1;
      const nextDoseStr = calculateNextDose(nowStr, type, qty);
      
      const treatmentRef = doc(db, "animais", animalId, "tratamentos", t.id);
      await updateDoc(treatmentRef, {
        historicoAplicacoes: updatedHistory,
        proximaDose: nextDoseStr
      });
      
      const user = auth.currentUser;
      const userName = user?.displayName || user?.email || "Voluntário";
      
      await addDoc(collection(db, "notificacoes"), {
        title: "Aviso Clínico: Dose Registrada",
        message: `O voluntário ${userName} registrou uma dose de '${t.name}' para o animal '${animal.name}'. Próxima dose prevista para: ${formatDateTime(nextDoseStr)}.`,
        type: "alerta",
        read: false,
        date: nowStr,
        targetUser: "gestor"
      });
      
      setTreatments(prev => prev.map(item => {
        if (item.id === t.id) {
          return {
            ...item,
            historicoAplicacoes: updatedHistory,
            proximaDose: nextDoseStr
          };
        }
        return item;
      }));
      
    } catch (e) {
      console.error("Erro ao registrar dose:", e);
    }
  };

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 text-blue-500 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <Card className="flex flex-col gap-1">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Castrado</p>
          <p className={`text-sm font-bold flex items-center gap-1.5 ${animal.castrado ? "text-emerald-400" : "text-rose-400"}`}>
            {animal.castrado ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
            {animal.castrado ? "Sim" : "Não"}
          </p>
        </Card>
        <Card className="flex flex-col gap-1">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Microchipado</p>
          <p className={`text-sm font-bold flex items-center gap-1.5 ${animal.microchipado ? "text-emerald-400" : "text-rose-400"}`}>
            {animal.microchipado ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
            {animal.microchipado ? "Sim" : "Não"}
          </p>
        </Card>
        <Card className="flex flex-col gap-1">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Vacinado</p>
          <p className={`text-sm font-bold flex items-center gap-1.5 ${animal.vacinado ? "text-emerald-400" : "text-rose-400"}`}>
            {animal.vacinado ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
            {animal.vacinado ? "Sim" : "Não"}
          </p>
        </Card>
        <Card className="flex flex-col gap-1">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Vermifugado</p>
          <p className={`text-sm font-bold flex items-center gap-1.5 ${animal.vermifugado ? "text-emerald-400" : "text-rose-400"}`}>
            {animal.vermifugado ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
            {animal.vermifugado ? "Sim" : "Não"}
          </p>
        </Card>
        {animal.weight && (
          <Card className="flex flex-col gap-1 col-span-2">
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Último Peso Registrado</p>
            <p className="text-sm font-bold text-white flex items-center gap-1.5">
              <Weight className="w-4 h-4 text-blue-400" />
              {animal.weight} kg
            </p>
          </Card>
        )}
      </div>

      <div>
        <SectionHeader title="Vacinas" icon={Syringe} onAdd={() => setSheet("vaccine")} />
        {vaccines.length === 0 ? <Empty label="Nenhuma vacina registrada." /> : (
          <div className="space-y-2.5">
            {vaccines.map((v, i) => (
              <Card key={v.id ?? i} className="flex flex-col gap-2">
                <p className="text-white font-bold text-sm">{v.name || v.nome || "Vacina"}</p>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Aplicada: {parseDateString(v.dataAplicacao || v.date)}</span>
                  <span className="text-blue-400 flex items-center gap-1"><Clock className="w-3 h-3" /> Próxima: {parseDateString(v.dataProximaDose || v.next)}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <SectionHeader title="Tratamentos Ativos" icon={Stethoscope} onAdd={() => setSheet("treatment")} />
        {treatments.length === 0 ? <Empty label="Nenhum tratamento ativo." /> : (
          <div className="space-y-2.5">
            {treatments.map((t, i) => (
              <Card key={t.id ?? i} className="flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-bold text-sm">{t.name}</p>
                    <p className="text-slate-400 text-xs mt-1">Período: {t.period}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${t.status === "Em andamento" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`}>
                    {t.status}
                  </span>
                </div>
                
                <div className="border-t border-white/[0.03] pt-2 flex flex-col gap-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Início:</span>
                    <span className="text-slate-300 font-semibold">{t.startDate ? new Date(t.startDate + "T00:00:00").toLocaleDateString("pt-BR") : "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Próxima Dose:</span>
                    <span className="text-blue-400 font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-blue-400" />
                      {formatDateTime(t.proximaDose)}
                    </span>
                  </div>
                  {t.historicoAplicacoes && t.historicoAplicacoes.length > 0 && (
                    <div className="flex justify-between">
                      <span>Última dose:</span>
                      <span className="text-emerald-400 font-semibold">
                        {formatDateTime(t.historicoAplicacoes[t.historicoAplicacoes.length - 1])} ({t.historicoAplicacoes.length} aplicadas)
                      </span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleRegisterDose(t)}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/20 active:scale-[0.98] mt-1 cursor-pointer"
                >
                  ✔️ Registrar Dose Realizada
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {sheet === "vaccine" && (
        <BottomSheet title="Registrar Vacina" onClose={() => setSheet(null)}>
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome da vacina *</label>
              <input value={vForm.name} onChange={e => setVForm(f => ({...f, name: e.target.value}))}
                placeholder="Ex: V10, Antirrábica..." type="text"
                className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors placeholder:text-slate-600" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Data de aplicação *</label>
              <input value={vForm.date} onChange={e => setVForm(f => ({...f, date: e.target.value}))} type="date"
                className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Próxima aplicação</label>
              <input value={vForm.next} onChange={e => setVForm(f => ({...f, next: e.target.value}))} type="date"
                className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors" />
            </div>
            <button onClick={saveVaccine} disabled={saving}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Syringe className="w-4 h-4" />}
              Salvar Vacina
            </button>
          </div>
        </BottomSheet>
      )}

      {sheet === "treatment" && (
        <BottomSheet title="Registrar Tratamento" onClose={() => setSheet(null)}>
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome / Medicamento *</label>
              <input value={tForm.name} onChange={e => setTForm(f => ({...f, name: e.target.value}))}
                placeholder="Ex: Antibiótico - Amoxicilina" type="text"
                className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors placeholder:text-slate-600" />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tipo do Período *</label>
                <select value={tForm.periodType} onChange={e => setTForm(f => ({...f, periodType: e.target.value}))}
                  className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                  <option value="Hora">Hora</option>
                  <option value="Diário">Diário</option>
                  <option value="Semanal">Semanal</option>
                  <option value="Mensal">Mensal</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Frequência / Qtd *</label>
                <input value={tForm.periodQty} onChange={e => setTForm(f => ({...f, periodQty: Number(e.target.value)}))}
                  placeholder="Ex: 8, 1..." type="number" min="1"
                  className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors placeholder:text-slate-600" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Data de início</label>
              <input value={tForm.startDate} onChange={e => setTForm(f => ({...f, startDate: e.target.value}))} type="date"
                className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors" />
            </div>
            <button onClick={saveTreatment} disabled={saving}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Stethoscope className="w-4 h-4" />}
              Salvar Tratamento
            </button>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

// ─── ABA: ADOÇÃO ─────────────────────────────────────────────────────────────

function AdoptionTab({ animal }: { animal: Animal }) {
  return (
    <div className="space-y-4">
      <Card>
        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Status de Adoção</p>
        <StatusBadge status={animal.status} />
      </Card>

      {animal.description && (
        <div>
          <SectionHeader title="Descrição para Adoção" icon={Heart} />
          <Card>
            <p className="text-slate-300 text-sm leading-relaxed">{animal.description}</p>
          </Card>
        </div>
      )}

      <div>
        <SectionHeader title="Perfil do Animal" icon={PawPrint} />
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: "Espécie",  value: animal.species },
            { label: "Sexo",     value: animal.sex },
            { label: "Fase",     value: animal.ageGroup },
            { label: "Pelagem",  value: animal.coat || "—" },
          ].map(item => (
            <Card key={item.label} className="flex flex-col gap-1">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{item.label}</p>
              <p className="text-white text-sm font-bold">{item.value}</p>
            </Card>
          ))}
        </div>
      </div>

      {animal.location && (
        <Card className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Localização no Campus</p>
            <p className="text-white text-sm font-bold">{animal.location}</p>
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── ABA: DESPESAS ────────────────────────────────────────────────────────────

function ExpensesTab({ animalId }: { animalId: string }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading]   = useState(true);
  const [sheet, setSheet]       = useState(false);
  const [form, setForm]         = useState({ description: "", amount: "", date: "", category: "Veterinário" });
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    getDocs(collection(db, "animais", animalId, "despesas"))
      .then(s => setExpenses(s.docs.map(d => ({ id: d.id, ...d.data() } as Expense))))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [animalId]);

  const save = async () => {
    if (!form.description || !form.amount) return;
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, "animais", animalId, "despesas"), form);
      setExpenses(e => [...e, { id: ref.id, ...form }]);
      setForm({ description: "", amount: "", date: "", category: "Veterinário" });
      setSheet(false);
    } finally { setSaving(false); }
  };

  const total = expenses.reduce((sum, e) => {
    const num = parseFloat(e.amount.replace(/[^0-9,.]/g, "").replace(",", "."));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 text-blue-500 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      {expenses.length > 0 && (
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Registrado</p>
            <p className="text-2xl font-black text-white">R$ {total.toFixed(2).replace(".", ",")}</p>
          </div>
          <DollarSign className="w-8 h-8 text-blue-500/30" />
        </Card>
      )}

      <SectionHeader title="Histórico de Despesas" icon={DollarSign} onAdd={() => setSheet(true)} />

      {expenses.length === 0 ? <Empty label="Nenhuma despesa registrada." /> : (
        <div className="space-y-2.5">
          {expenses.map((e, i) => (
            <Card key={e.id ?? i} className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm truncate">{e.description}</p>
                <p className="text-xs text-slate-500 mt-0.5">{e.date} {e.category ? `· ${e.category}` : ""}</p>
              </div>
              <span className="text-rose-400 font-black text-sm shrink-0">{e.amount}</span>
            </Card>
          ))}
        </div>
      )}

      {sheet && (
        <BottomSheet title="Registrar Despesa" onClose={() => setSheet(false)}>
          <div className="space-y-4">
            {[
              { label: "Descrição *", key: "description", placeholder: "Ex: Consulta veterinária", type: "text" },
              { label: "Valor *",     key: "amount",      placeholder: "Ex: R$ 120,00",            type: "text" },
              { label: "Data",        key: "date",        placeholder: "",                         type: "date" },
            ].map(f => (
              <div key={f.key} className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{f.label}</label>
                <input value={(form as any)[f.key]} onChange={e => setForm(v => ({...v, [f.key]: e.target.value}))}
                  type={f.type} placeholder={f.placeholder}
                  className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors placeholder:text-slate-600" />
              </div>
            ))}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Categoria</label>
              <select value={form.category} onChange={e => setForm(v => ({...v, category: e.target.value}))}
                className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                {["Veterinário", "Alimentação", "Medicamento", "Castração", "Outro"].map(c => (
                  <option key={c} value={c} className="bg-slate-900">{c}</option>
                ))}
              </select>
            </div>
            <button onClick={save} disabled={saving}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <DollarSign className="w-4 h-4" />}
              Salvar Despesa
            </button>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

// ─── ABA: FOLLOW-UP ──────────────────────────────────────────────────────────

function FollowUpTab({ animalId }: { animalId: string }) {
  const [items, setItems]   = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [sheet, setSheet]   = useState(false);
  const [form, setForm]     = useState({ note: "", author: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDocs(collection(db, "animais", animalId, "followups"))
      .then(s => {
        const list = s.docs.map(d => ({ id: d.id, ...d.data() } as FollowUp));
        list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setItems(list);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [animalId]);

  const save = async () => {
    if (!form.note) return;
    setSaving(true);
    try {
      const data = {
        ...form,
        date: new Date().toLocaleDateString("pt-BR"),
      };
      const ref = await addDoc(collection(db, "animais", animalId, "followups"), data);
      setItems(v => [{ id: ref.id, ...data }, ...v]);
      setForm({ note: "", author: "" });
      setSheet(false);
    } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 text-blue-500 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <SectionHeader title="Registros de Acompanhamento" icon={ClipboardList} onAdd={() => setSheet(true)} />

      {items.length === 0 ? <Empty label="Nenhum registro de follow-up." /> : (
        <div className="space-y-2.5">
          {items.map((item, i) => (
            <Card key={item.id ?? i} className="flex flex-col gap-2">
              <p className="text-slate-300 text-sm leading-relaxed">{item.note}</p>
              <div className="flex justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />{item.author || "Voluntário"}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />{item.date}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {sheet && (
        <BottomSheet title="Novo Registro" onClose={() => setSheet(false)}>
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Observação *</label>
              <textarea value={form.note} onChange={e => setForm(f => ({...f, note: e.target.value}))}
                rows={4} placeholder="Descreva o acompanhamento realizado..."
                className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors resize-none placeholder:text-slate-600" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Seu nome</label>
              <input value={form.author} onChange={e => setForm(f => ({...f, author: e.target.value}))}
                type="text" placeholder="Ex: Maria Silva"
                className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors placeholder:text-slate-600" />
            </div>
            <button onClick={save} disabled={saving}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardList className="w-4 h-4" />}
              Salvar Registro
            </button>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────

export function AnimalProfile() {
  const navigate  = useNavigate();
  const { id }    = useParams<{ id: string }>();
  const [animal, setAnimal]     = useState<Animal | null>(null);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState("saude");

  // Estados de Edição Controlada
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm]   = useState<Partial<Animal>>({});
  const [sendingRequest, setSendingRequest] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);

  const tabs = [
    { id: "saude",    label: "Saúde",    icon: Stethoscope },
    { id: "adocao",   label: "Adoção",   icon: Heart       },
    { id: "despesas", label: "Despesas", icon: DollarSign  },
    { id: "followup", label: "Follow-up",icon: ClipboardList},
  ];

  useEffect(() => {
    if (!id) return;
    getDoc(doc(db, "animais", id))
      .then(snap => {
        if (snap.exists()) setAnimal({ id: snap.id, ...snap.data() } as Animal);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleOpenEdit = () => {
    if (animal) {
      setEditForm(animal);
      setIsEditing(true);
      setRequestSuccess(false);
    }
  };

  const handleSaveEditRequest = async () => {
    setSendingRequest(true);
    try {
      const user = auth.currentUser;
      const userName = user?.displayName || user?.email || "Voluntário em Campo";

      // Em vez de atualizar a tabela animais, cria um pedido na coleção aprovacoes
      await addDoc(collection(db, "aprovacoes"), {
        type: "EDITAR_ANIMAL",
        animalId: animal!.id,
        animalName: animal!.name,
        requestedBy: userName,
        requestedAt: new Date().toISOString(),
        status: "Pendente",
        newData: editForm,
        oldData: animal
      });

      setRequestSuccess(true);
      setTimeout(() => {
        setIsEditing(false);
        setRequestSuccess(false);
      }, 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSendingRequest(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
      <p className="text-sm text-slate-400 font-medium animate-pulse">Carregando ficha...</p>
    </div>
  );

  if (!animal) return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center gap-4 px-8 text-center">
      <AlertCircle className="w-12 h-12 text-rose-500" />
      <p className="text-white font-bold text-lg">Animal não encontrado</p>
      <p className="text-slate-400 text-sm">Este registro pode ter sido removido.</p>
      <button onClick={() => navigate(-1)} className="mt-2 text-blue-400 font-bold text-sm">← Voltar</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-24 relative overflow-x-hidden">

      {/* Efeito de luz de fundo */}
      <div className="absolute top-0 left-[-20vw] w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* ── HERO COM FOTO ── */}
      <div className="relative w-full h-64 bg-slate-900 shrink-0 overflow-hidden">
        {animal.image ? (
          <img src={animal.image} alt={animal.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-900">
            <PawPrint className="w-16 h-16 text-slate-700" />
          </div>
        )}
        {/* Gradiente de baixo */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#020617] to-transparent pointer-events-none" />

        {/* Botão voltar */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-10 h-10 bg-black/50 hover:bg-black/70 border border-white/10 backdrop-blur-md rounded-xl flex items-center justify-center text-white transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Botão de Editar Perfil */}
        <button
          onClick={handleOpenEdit}
          className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-blue-600 border border-white/10 backdrop-blur-md rounded-xl flex items-center justify-center text-white transition-colors"
        >
          <Edit2 className="w-5 h-5" />
        </button>

        {/* Nome e status sobre a imagem */}
        <div className="absolute bottom-4 left-5 right-5">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">
            {animal.species} · {animal.sex} · {animal.ageGroup}
          </p>
          <div className="flex items-end justify-between gap-3">
            <h1 className="text-3xl font-black text-white tracking-tight leading-none">{animal.name}</h1>
            <StatusBadge status={animal.status} />
          </div>
        </div>
      </div>

      {/* ── ABAS ── */}
      <div className="sticky top-0 z-40 bg-[#020617]/90 backdrop-blur-xl border-b border-white/5">
        <div className="flex">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 ${
                  isActive
                    ? "text-blue-400 border-blue-500"
                    : "text-slate-600 border-transparent hover:text-slate-400"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── CONTEÚDO DAS ABAS ── */}
      <div className="p-5 max-w-md mx-auto">
        {activeTab === "saude"    && <HealthTab    animalId={id!} animal={animal} />}
        {activeTab === "adocao"   && <AdoptionTab  animal={animal} />}
        {activeTab === "despesas" && <ExpensesTab  animalId={id!} />}
        {activeTab === "followup" && <FollowUpTab  animalId={id!} />}
      </div>

      {/* ── MODAL DE SOLICITAÇÃO DE EDIÇÃO ── */}
      {isEditing && (
        <BottomSheet title="Editar Perfil" onClose={() => setIsEditing(false)}>
          {requestSuccess ? (
            <div className="flex flex-col items-center text-center py-6 animate-in zoom-in duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Solicitação Enviada!</h3>
              <p className="text-sm text-slate-400">O administrador do sistema irá rever as suas alterações antes de aplicar no perfil oficial.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 mb-2 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-blue-300 leading-relaxed font-medium">As alterações feitas aqui serão enviadas como pedido de aprovação para o Gestor.</p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome do Animal</label>
                <input value={editForm.name || ""} onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  type="text" className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors" />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Espécie</label>
                  <select value={editForm.species || ""} onChange={e => setEditForm({ ...editForm, species: e.target.value })}
                    className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                    <option value="Cachorro">Cachorro</option>
                    <option value="Gato">Gato</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sexo</label>
                  <select value={editForm.sex || ""} onChange={e => setEditForm({ ...editForm, sex: e.target.value })}
                    className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                    <option value="Macho">Macho</option>
                    <option value="Fêmea">Fêmea</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Fase</label>
                  <select value={editForm.ageGroup || ""} onChange={e => setEditForm({ ...editForm, ageGroup: e.target.value })}
                    className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                    <option value="Filhote">Filhote</option>
                    <option value="Jovem">Jovem</option>
                    <option value="Adulto">Adulto</option>
                    <option value="Idoso">Idoso</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Status Geral</label>
                  <select value={editForm.status || ""} onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                    <option value="Para Adoção">Para Adoção</option>
                    <option value="Em cuidado">Em Cuidado</option>
                    <option value="Em tratamento grave">Em tratamento grave</option>
                    <option value="Adotado">Adotado</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Descrição</label>
                <textarea value={editForm.description || ""} onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                  rows={3} className="w-full bg-slate-800 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors resize-none" />
              </div>

              <button onClick={handleSaveEditRequest} disabled={sendingRequest}
                className="w-full mt-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2">
                {sendingRequest ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                Enviar para Aprovação
              </button>
            </div>
          )}
        </BottomSheet>
      )}
    </div>
  );
}