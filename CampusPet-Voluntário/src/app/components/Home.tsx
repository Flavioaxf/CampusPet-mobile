import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  PawPrint, MapPin, AlertTriangle, CheckCircle2, 
  Clock, PlusCircle, Map, ShieldAlert, Loader2, 
  ChevronRight, Heart, User 
} from "lucide-react";
import { motion } from "motion/react";
import { collection, getDocs, query, where, limit } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";

interface Animal {
  id: string;
  name: string;
  species: string;
  sex: string;
  ageGroup: string;
  image?: string;
}

interface Occurrence {
  id: string;
  localizacao: string;
  descricao: string;
  data: string;
  status: string;
}

export function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [volunteerName, setVolunteerName] = useState("Voluntário");

  // --- ESTADOS COM DADOS REAIS ---
  const [stats, setStats] = useState({
    totalAnimals: 0,
    totalPoints: 0,
    pendingAlerts: 0,
  });
  
  const [recentAnimals, setRecentAnimals] = useState<Animal[]>([]);
  const [activeOccurrences, setActiveOccurrences] = useState<Occurrence[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // 1. Identificar o nome do voluntário conectado
        const user = auth.currentUser;
        if (user) {
          if (user.displayName) {
            setVolunteerName(user.displayName.split(" ")[0]);
          } else if (user.email) {
            const qVol = query(collection(db, "voluntarios"), where("email", "==", user.email.toLowerCase().trim()));
            const snapVol = await getDocs(qVol);
            if (!snapVol.empty) {
              setVolunteerName(snapVol.docs[0].data().name.split(" ")[0]);
            }
          }
        }

        // 2. Buscar total de Animais e carregar os últimos 3 cadastrados
        const snapAnimais = await getDocs(collection(db, "animais"));
        const animalsList: Animal[] = [];
        snapAnimais.forEach(doc => {
          const data = doc.data();
          animalsList.push({
            id: doc.id,
            name: data.name || "Sem Nome",
            species: data.species || "N/A",
            sex: data.sex || "N/A",
            ageGroup: data.ageGroup || "N/A",
            image: data.image
          });
        });
        setRecentAnimals(animalsList.slice(-3).reverse()); // Pega os 3 mais recentes

        // 3. Buscar total de Pontos de Alimentação
        const snapPontos = await getDocs(collection(db, "pontos_alimentacao"));
        
        // 4. Buscar total de Ocorrências Pendentes e carregar as últimas ativas
        const qDenuncias = query(collection(db, "denuncias"), where("status", "==", "Pendente"));
        const snapDenuncias = await getDocs(qDenuncias);
        const occurrencesList: Occurrence[] = [];
        
        snapDenuncias.forEach(doc => {
          const data = doc.data();
          occurrencesList.push({
            id: doc.id,
            localizacao: data.localizacao || "Não informada",
            descricao: data.descricao || "",
            data: data.data || new Date().toISOString(),
            status: data.status
          });
        });
        // Ordenar por data mais recente
        occurrencesList.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
        setActiveOccurrences(occurrencesList.slice(0, 3));

        // Atualizar contadores globais em tempo real
        setStats({
          totalAnimals: snapAnimais.size,
          totalPoints: snapPontos.size || 5, // Fallback caso a coleção esteja vazia no início
          pendingAlerts: snapDenuncias.size,
        });

      } catch (error) {
        console.error("Erro ao carregar dados do dashboard do voluntário:", error);
      } {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-24 relative overflow-x-hidden">
      {/* Efeitos de Iluminação Fluida Identitária */}
      <div className="absolute top-[-10dvh] left-[-20vw] w-80 h-80 bg-blue-600/15 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-[30dvh] right-[-20vw] w-80 h-80 bg-emerald-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* --- HEADER DO APP (SAUDAÇÃO) --- */}
      <header className="p-6 pt-8 flex items-center justify-between sticky top-0 bg-[#020617]/80 backdrop-blur-md z-40 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-[0_0_20px_rgba(37,99,235,0.3)]">
            <PawPrint className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">Olá, {volunteerName}!</h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Campus Central · UERN</p>
          </div>
        </div>
        <button 
          onClick={() => navigate("/notificacoes")} 
          className="w-10 h-10 bg-slate-900/60 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-colors relative"
        >
          <Clock className="w-5 h-5" />
          {stats.pendingAlerts > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          )}
        </button>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
          <p className="text-sm font-medium text-slate-400 animate-pulse">Sincronizando dados de campo...</p>
        </div>
      ) : (
        <div className="p-5 space-y-6 max-w-md mx-auto">
          
          {/* --- CARDS DE MÉTRICAS REAIS --- */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-lg">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center mb-2"><PawPrint className="w-4 h-4" /></div>
              <span className="text-2xl font-black text-white leading-none">{stats.totalAnimals}</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide mt-1.5">Animais</span>
            </div>

            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-lg">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2"><MapPin className="w-4 h-4" /></div>
              <span className="text-2xl font-black text-white leading-none">{stats.totalPoints}</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide mt-1.5">Estações</span>
            </div>

            <div className={`backdrop-blur-xl border rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-lg transition-colors ${
              stats.pendingAlerts > 0 ? "bg-rose-500/10 border-rose-500/20" : "bg-slate-900/50 border-white/5"
            }`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${
                stats.pendingAlerts > 0 ? "bg-rose-500/20 text-rose-400" : "bg-slate-800 text-slate-400"
              }`}><AlertTriangle className="w-4 h-4" /></div>
              <span className={`text-2xl font-black leading-none ${stats.pendingAlerts > 0 ? "text-rose-400" : "text-white"}`}>{stats.pendingAlerts}</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide mt-1.5">Alertas</span>
            </div>
          </div>

          {/* --- BOTÕES DE AÇÃO RÁPIDA (CRUD OPERACIONAL) --- */}
          <div className="space-y-3">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Ações Rápidas de Campo</p>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => navigate("/registrar-animal")}
                className="p-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl flex flex-col items-start gap-3 shadow-lg shadow-blue-600/10 transition-all active:scale-95"
              >
                <PlusCircle className="w-6 h-6" />
                <span className="text-sm tracking-tight leading-tight text-left">Cadastrar <br/>Novo Pet</span>
              </button>

              <button 
                onClick={() => navigate("/mapa")}
                className="p-4 bg-slate-900/60 hover:bg-slate-900 border border-white/10 text-white font-bold rounded-2xl flex flex-col items-start gap-3 shadow-lg transition-all active:scale-95"
              >
                <Map className="w-6 h-6 text-emerald-400" />
                <span className="text-sm tracking-tight leading-tight text-left">Rotas &amp; <br/>Alimentação</span>
              </button>
            </div>
            
            <button 
              onClick={() => navigate("/reportar-ocorrencia")}
              className="w-full p-4 bg-rose-600/10 border border-rose-500/20 hover:bg-rose-600/20 text-rose-400 font-bold rounded-2xl flex items-center justify-between px-5 transition-all active:scale-98"
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-5 h-5" />
                <span className="text-sm">Reportar Emergência / Ocorrência</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* --- ALERTAS ATIVOS (DADOS REAIS FIRESTORE) --- */}
          {activeOccurrences.length > 0 && (
            <div className="space-y-3">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Ocorrências Pendentes no Campus</p>
              <div className="space-y-2.5">
                {activeOccurrences.map((occ) => (
                  <div 
                    key={occ.id} 
                    onClick={() => navigate(`/inspecao`)}
                    className="p-4 bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl flex items-start gap-3.5 hover:border-white/10 transition-colors cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-white truncate max-w-[150px]">{occ.localizacao}</span>
                        <span className="text-[9px] font-mono text-slate-500">
                          {new Date(occ.data).toLocaleDateString("pt-BR", {day: "2-digit", month: "2-digit"})}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1 leading-relaxed">{occ.descricao || "Sem descrição informada."}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* --- ÚLTIMOS ANIMAIS MONITORADOS --- */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Últimos Pets Monitorados</p>
              <button onClick={() => navigate("/animais")} className="text-[10px] font-black text-blue-400 uppercase tracking-widest hover:text-blue-300">Ver Todos</button>
            </div>
            
            <div className="space-y-2.5">
              {recentAnimals.map((animal) => (
                <div 
                  key={animal.id} 
                  onClick={() => navigate(`/animal/${animal.id}`)}
                  className="p-3 bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl flex items-center justify-between group hover:border-white/10 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-800 border border-white/10 overflow-hidden shrink-0">
                      {animal.image ? (
                        <img src={animal.image} alt={animal.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600 bg-slate-950"><User className="w-5 h-5" /></div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-sm tracking-tight truncate">{animal.name}</h4>
                      <p className="text-[10px] text-slate-500 font-medium mt-0.5">{animal.species} · {animal.ageGroup} · {animal.sex}</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-slate-950/40 border border-white/5 flex items-center justify-center text-slate-500 group-hover:text-blue-400 group-hover:border-blue-500/20 transition-all shrink-0">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}