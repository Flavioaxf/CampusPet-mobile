import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, Plus, ChevronRight } from "lucide-react";

export function AnimalList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Todos");

  const filters = ["Todos", "Cão", "Gato", "Outro"];

  const animals = [
    { id: "1", name: "Rex", species: "Cão", status: "Em cuidado", statusColor: "emerald", image: "🐕" },
    { id: "2", name: "Luna", species: "Gato", status: "Para adoção", statusColor: "blue", image: "🐈" },
    { id: "3", name: "Thor", species: "Cão", status: "Em tratamento grave", statusColor: "rose", image: "🐕" },
    { id: "4", name: "Mia", species: "Gato", status: "Pendente", statusColor: "amber", image: "🐈" },
    { id: "5", name: "Max", species: "Cão", status: "Em cuidado", statusColor: "emerald", image: "🐕" },
  ];

  const statusColors = {
    emerald: "bg-emerald-400/20 border-emerald-400/30 text-emerald-400",
    blue: "bg-blue-400/20 border-blue-400/30 text-blue-400",
    amber: "bg-amber-400/20 border-amber-400/30 text-amber-400",
    rose: "bg-rose-400/20 border-rose-400/30 text-rose-400",
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 pt-6 px-4 pb-4">
      {/* Search */}
      <div className="mb-4 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar animais..."
          className="w-full h-12 pl-12 pr-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-all min-h-[40px] ${
              filter === f
                ? "bg-blue-600 text-white"
                : "bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Animal List */}
      <div className="space-y-3 mb-20">
        {animals.map((animal) => (
          <button
            key={animal.id}
            onClick={() => navigate(`/animals/${animal.id}`)}
            className="w-full p-4 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-all flex items-center gap-4"
          >
            <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-3xl flex-shrink-0">
              {animal.image}
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-slate-900 dark:text-white mb-1">{animal.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{animal.species}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 border rounded-full text-xs whitespace-nowrap ${statusColors[animal.statusColor as keyof typeof statusColors]}`}>
                {animal.status}
              </span>
              <ChevronRight size={20} className="text-slate-400 dark:text-slate-500" />
            </div>
          </button>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/animals/register")}
        className="fixed bottom-24 right-4 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all active:scale-95"
      >
        <Plus size={24} />
      </button>
    </div>
  );
}
