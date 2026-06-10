import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Plus, Filter } from "lucide-react";
import { motion } from "motion/react";

interface Expense {
  id: number;
  animalName: string;
  animalPhoto: string;
  category: string;
  value: number;
  date: string;
  registeredBy: string;
}

const expenses: Expense[] = [
  { id: 1, animalName: "Rex", animalPhoto: "🐕", category: "Vacina", value: 80, date: "15/01/2026", registeredBy: "Maria Santos" },
  { id: 2, animalName: "Luna", animalPhoto: "🐱", category: "Consulta", value: 120, date: "10/04/2026", registeredBy: "Carlos Souza" },
  { id: 3, animalName: "Rex", animalPhoto: "🐕", category: "Medicamento", value: 45, date: "10/04/2026", registeredBy: "Carlos Souza" },
  { id: 4, animalName: "Bob", animalPhoto: "🐕", category: "Exame", value: 200, date: "05/03/2026", registeredBy: "Ana Costa" },
  { id: 5, animalName: "Nina", animalPhoto: "🐱", category: "Cirurgia", value: 450, date: "20/02/2026", registeredBy: "Pedro Lima" },
  { id: 6, animalName: "Max", animalPhoto: "🐕", category: "Ração", value: 150, date: "01/04/2026", registeredBy: "Julia Rocha" },
];

const categoryTotals = expenses.reduce((acc, expense) => {
  acc[expense.category] = (acc[expense.category] || 0) + expense.value;
  return acc;
}, {} as Record<string, number>);

const categoryColors = [
  "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "bg-purple-500/20 text-purple-400 border-purple-500/30",
  "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  "bg-amber-500/20 text-amber-400 border-amber-500/30",
  "bg-rose-500/20 text-rose-400 border-rose-500/30",
];

export function Expenses() {
  const [filteredExpenses] = useState(expenses);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Despesas</h1>
          <p className="text-slate-400">Gestão de despesas por animal</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-5 h-5" />
          Nova Despesa
        </button>
      </div>

      {/* Filters */}
      <GlassCard>
        <div className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <select className="flex-1 px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todos animais</option>
              <option value="rex">Rex</option>
              <option value="luna">Luna</option>
              <option value="bob">Bob</option>
            </select>
            <select className="flex-1 px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todas categorias</option>
              <option value="vacina">Vacina</option>
              <option value="consulta">Consulta</option>
              <option value="medicamento">Medicamento</option>
              <option value="exame">Exame</option>
              <option value="cirurgia">Cirurgia</option>
            </select>
            <div className="flex gap-2">
              <input
                type="date"
                className="px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="date"
                className="px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Expenses Table */}
      <GlassCard delay={0.2}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Animal</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Categoria</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Valor</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Data</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Registrado por</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense, index) => (
                <motion.tr
                  key={expense.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-2xl">
                        {expense.animalPhoto}
                      </div>
                      <span className="text-sm font-medium text-white">{expense.animalName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-medium border border-purple-500/30">
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-white font-medium">R$ {expense.value.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{expense.date}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{expense.registeredBy}</td>
                  <td className="px-6 py-4">
                    <button className="text-xs font-medium text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 px-3 py-1 rounded transition-colors">
                      Ver detalhes
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Category Summary */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Total por Categoria</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(categoryTotals).map(([category, total], index) => (
            <GlassCard key={category} hover delay={0.4 + index * 0.05}>
              <div className="p-4">
                <p className={`text-xs font-medium mb-2 px-3 py-1 rounded-full inline-block border ${categoryColors[index % categoryColors.length]}`}>
                  {category}
                </p>
                <p className="text-2xl font-bold text-white">R$ {total.toFixed(2)}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
