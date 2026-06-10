import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Search, Plus, Grid, List, Eye, Edit, Skull, Heart, FileText } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { motion } from "motion/react";

const animals = [
  { id: 1, name: "Rex", species: "Cachorro", sex: "Macho", age: "Adulto", status: "Em cuidado", statusColor: "emerald", tag: "ABC123", photo: "🐕" },
  { id: 2, name: "Luna", species: "Gato", sex: "Fêmea", age: "Filhote", status: "Para Adoção", statusColor: "blue", tag: "DEF456", photo: "🐱" },
  { id: 3, name: "Bob", species: "Cachorro", sex: "Macho", age: "Adulto", status: "Pendente", statusColor: "amber", tag: null, photo: "🐕" },
  { id: 4, name: "Nina", species: "Gato", sex: "Fêmea", age: "Idoso", status: "Em tratamento grave", statusColor: "rose", tag: "GHI789", photo: "🐱" },
  { id: 5, name: "Max", species: "Cachorro", sex: "Macho", age: "Adulto", status: "Em cuidado", statusColor: "emerald", tag: "JKL012", photo: "🐕" },
  { id: 6, name: "Mel", species: "Gato", sex: "Fêmea", age: "Adulto", status: "Óbito", statusColor: "slate", tag: null, photo: "🐱" },
];

const adoptedAnimals = [
  { id: 7, name: "Thor", species: "Cachorro", adoptedDate: "15/03/2026", adopter: "Carlos Mendes", status: "Adotado", statusColor: "blue", photo: "🐕", lastFollowUp: "Bem" },
  { id: 8, name: "Mia", species: "Gato", adoptedDate: "02/04/2026", adopter: "Fernanda Costa", status: "Adotado", statusColor: "blue", photo: "🐱", lastFollowUp: "Atenção" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 30 } }
};

const getStatusBadgeClasses = (color: string) => {
  const classes: Record<string, string> = {
    emerald: "bg-emerald-500/20 text-emerald-400",
    blue: "bg-blue-500/20 text-blue-400",
    amber: "bg-amber-500/20 text-amber-400",
    rose: "bg-rose-500/20 text-rose-400",
    slate: "bg-slate-500/20 text-slate-400",
  };
  return classes[color] || classes.slate;
};

export function AnimalList() {
  const [searchParams] = useSearchParams();
  const isAdoptionTab = searchParams.get("tab") === "adoption";
  
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [searchQuery, setSearchQuery] = useState("");

  // --- RENDERIZAÇÃO: ABA DE ADOÇÃO E FOLLOW-UP ---
  if (isAdoptionTab) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Adoção e Follow-up</h1>
            <p className="text-slate-400">Acompanhamento de animais adotados</p>
          </div>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 will-change-transform"
          variants={containerVariants} initial="hidden" animate="visible"
        >
          {adoptedAnimals.map((animal) => (
            <motion.div key={animal.id} variants={itemVariants}>
              <GlassCard hover>
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500/20 to-emerald-500/20 flex items-center justify-center text-4xl">
                      {animal.photo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-white mb-1">{animal.name}</h3>
                      <p className="text-sm text-slate-400">Adotante: {animal.adopter}</p>
                      <p className="text-xs text-emerald-400 mt-1">Adotado em {animal.adoptedDate}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mb-4 p-3 bg-slate-800/50 rounded-lg border border-white/5">
                    <span className="text-xs text-slate-400">Último Follow-up:</span>
                    <span className={`text-xs font-bold ${animal.lastFollowUp === "Atenção" ? "text-amber-400" : "text-emerald-400"}`}>
                      {animal.lastFollowUp}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to={`/animais/${animal.id}`}
                      className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2 text-sm transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      Novo Follow-up
                    </Link>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    );
  }

  // --- RENDERIZAÇÃO: ABA DE LISTAGEM GERAL ---
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Listagem de Animais</h1>
          <p className="text-slate-400">{animals.length} animais cadastrados</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-5 h-5" />
          Cadastrar Animal
        </button>
      </div>

      <GlassCard>
        <div className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar animais..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select className="px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todas espécies</option>
              <option value="cachorro">Cachorro</option>
              <option value="gato">Gato</option>
            </select>
            <select className="px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todos status</option>
              <option value="cuidado">Em cuidado</option>
              <option value="adocao">Para Adoção</option>
              <option value="pendente">Pendente</option>
              <option value="tratamento">Em tratamento grave</option>
            </select>
            <select className="px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todos sexos</option>
              <option value="macho">Macho</option>
              <option value="femea">Fêmea</option>
            </select>
            <div className="flex gap-2 border border-white/10 rounded-lg p-1 bg-slate-800/30">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded transition-colors ${viewMode === "grid" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`p-2 rounded transition-colors ${viewMode === "table" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Grid Animado Otimizado */}
      {viewMode === "grid" ? (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 will-change-transform"
          variants={containerVariants} initial="hidden" animate="visible"
        >
          {animals.map((animal) => (
            <motion.div key={animal.id} variants={itemVariants}>
              <GlassCard hover>
                <div className={`p-6 ${animal.status === "Pendente" ? "border-l-4 border-amber-500" : ""}`}>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-4xl">
                      {animal.photo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-white mb-1">{animal.name}</h3>
                      <p className="text-sm text-slate-400">{animal.species} • {animal.sex}</p>
                      {animal.tag && (
                        <p className="text-xs text-purple-400 mt-1">Tag: {animal.tag}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClasses(animal.statusColor)}`}>
                      {animal.status}
                    </span>
                    <span className="text-xs text-slate-500">{animal.age}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/animais/${animal.id}`}
                      className="flex-1 px-3 py-2 bg-slate-800/50 hover:bg-slate-700/50 text-white rounded-lg flex items-center justify-center gap-2 text-sm transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      Prontuário
                    </Link>
                    <button className="px-3 py-2 bg-slate-800/50 hover:bg-slate-700/50 text-white rounded-lg transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="px-3 py-2 bg-slate-800/50 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition-colors">
                      <Skull className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        /* Tabela Normal */
        <GlassCard>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Animal</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Espécie</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Sexo</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody>
                {animals.map((animal) => (
                  <tr
                    key={animal.id}
                    className={`border-b border-white/5 hover:bg-white/5 transition-colors ${
                      animal.status === "Pendente" ? "border-l-4 border-amber-500" : ""
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-2xl">
                          {animal.photo}
                        </div>
                        <span className="text-sm font-medium text-white">{animal.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{animal.species}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{animal.sex}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClasses(animal.statusColor)}`}>
                        {animal.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/animais/${animal.id}`}
                          className="p-2 hover:bg-slate-700/50 rounded-lg text-slate-400 hover:text-white transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
}