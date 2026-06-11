import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Filter, ChevronRight, PawPrint, Loader2, AlertCircle } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";

interface Animal {
  id: string;
  name: string;
  species: string;
  sex: string;
  ageGroup: string;
  status: string;
  image?: string;
}

export function AnimalList() {
  const navigate = useNavigate();
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        const snap = await getDocs(collection(db, "animais"));
        const loadedAnimals: Animal[] = [];
        
        snap.forEach((doc) => {
          const data = doc.data();
          loadedAnimals.push({
            id: doc.id,
            name: data.name || "Sem Nome",
            species: data.species || "Desconhecido",
            sex: data.sex || "N/A",
            ageGroup: data.ageGroup || "N/A",
            status: data.status || "Ativo",
            image: data.image
          });
        });

        loadedAnimals.sort((a, b) => a.name.localeCompare(b.name));
        setAnimals(loadedAnimals);
      } catch (error) {
        console.error("Erro ao carregar animais:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnimals();
  }, []);

  const filteredAnimals = animals.filter(animal => 
    animal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    animal.species.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-24 relative overflow-x-hidden">
      <div className="absolute top-[10dvh] left-[-20vw] w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* HEADER FIXED CORRIGIDO (COM CAIXA COLORIDA) */}
      <header className="px-6 py-6 sticky top-0 bg-[#020617]/70 backdrop-blur-2xl z-40 border-b border-white/[0.03] flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white shadow-lg shadow-blue-900/20">
              <PawPrint className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">Animais</h1>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Gestão de Plantel</p>
            </div>
          </div>
          <button 
            onClick={() => navigate("/animals/register")}
            className="w-10 h-10 bg-blue-600 hover:bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Buscar por nome ou espécie..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/60 border border-white/10 focus:border-blue-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none transition-all placeholder:text-slate-600"
            />
          </div>
          <button className="w-12 h-12 bg-slate-900/60 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-colors shrink-0">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-5 pt-4">
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <p className="text-[10px] text-blue-300/80 leading-relaxed font-medium">
            Qualquer alteração ou exclusão feita nos perfis será enviada como <strong className="text-blue-400">solicitação de aprovação</strong> para a equipa administrativa.
          </p>
        </div>
      </div>

      <div className="p-5">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
            <p className="text-xs font-medium text-slate-500">A carregar plantel...</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAnimals.map((animal) => (
              <div 
                key={animal.id}
                onClick={() => navigate(`/animals/${animal.id}`)}
                className="bg-slate-900/50 backdrop-blur-md border border-white/5 p-3 rounded-2xl flex items-center gap-4 hover:border-white/10 transition-colors cursor-pointer group active:scale-[0.98]"
              >
                <div className="w-16 h-16 rounded-xl bg-slate-800 border border-white/10 overflow-hidden shrink-0 relative">
                  {animal.image ? (
                    <img src={animal.image} alt={animal.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600 bg-slate-950">
                      <PawPrint className="w-6 h-6" />
                    </div>
                  )}
                  <div className={`absolute top-1 right-1 w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${animal.status === 'Para Adoção' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-bold text-base truncate">{animal.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5 truncate">{animal.species} • {animal.sex} • {animal.ageGroup}</p>
                </div>

                <div className="w-8 h-8 flex items-center justify-center text-slate-600 group-hover:text-blue-400 transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            ))}

            {filteredAnimals.length === 0 && (
              <div className="text-center py-16 bg-slate-900/30 border border-white/5 rounded-2xl">
                <PawPrint className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <p className="text-sm text-slate-400">Nenhum animal encontrado.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}