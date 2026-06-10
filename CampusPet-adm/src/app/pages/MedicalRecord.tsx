import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { ArrowLeft, Plus, Syringe, Heart, DollarSign, FileText, Shield } from "lucide-react";
import { Link } from "react-router";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const weightHistory = [
  { date: "Jan", weight: 8.2 },
  { date: "Fev", weight: 8.5 },
  { date: "Mar", weight: 8.8 },
  { date: "Abr", weight: 9.1 },
];

const vaccines = [
  { name: "V10", date: "15/01/2026", nextDose: "15/01/2027", status: "Em dia" },
  { name: "Antirrábica", date: "20/01/2026", nextDose: "20/01/2027", status: "Em dia" },
  { name: "Giárdia", date: "10/02/2026", nextDose: "10/05/2026", status: "Próxima" },
];

const treatments = [
  { name: "Antibiótico (Amoxicilina)", dose: "250mg - 2x/dia", start: "10/04/2026", end: "20/04/2026" },
  { name: "Anti-inflamatório", dose: "1 comp - 1x/dia", start: "10/04/2026", end: "15/04/2026" },
];

const expenses = [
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
  { id: "audit", label: "Auditoria", icon: Shield },
];

export function MedicalRecord() {
  const [activeTab, setActiveTab] = useState("health");

  return (
    <div className="space-y-6">
      <div>
        <Link to="/animais" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Voltar para listagem
        </Link>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-6xl">
              🐕
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Rex</h1>
              <div className="flex flex-wrap gap-3 text-sm text-slate-400">
                <span>Cachorro • Macho • Adulto</span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">
                  Em cuidado
                </span>
                <span className="text-purple-400">Tag: ABC123</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <GlassCard>
        <div className="border-b border-white/10">
          <div className="flex gap-2 p-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === "health" && (
            <div className="space-y-6">
              {/* Castration Status */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3">Status de Castração</h3>
                <div className="flex items-center gap-3">
                  <span className="px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 text-sm font-medium">
                    Castrado
                  </span>
                  <span className="text-sm text-slate-400">Aprovado em 20/01/2026</span>
                </div>
              </div>

              {/* Vaccines */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3">Histórico de Vacinas</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Vacina</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Aplicação</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Próxima Dose</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vaccines.map((vaccine, index) => (
                        <tr key={index} className="border-b border-white/5">
                          <td className="px-4 py-3 text-sm text-white">{vaccine.name}</td>
                          <td className="px-4 py-3 text-sm text-slate-300">{vaccine.date}</td>
                          <td className="px-4 py-3 text-sm text-slate-300">{vaccine.nextDose}</td>
                          <td className="px-4 py-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              vaccine.status === "Em dia"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : "bg-amber-500/20 text-amber-400"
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

              {/* Weight History Chart */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3">Histórico de Peso</h3>
                <div className="h-64 bg-slate-800/30 rounded-lg p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weightHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="date" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1e293b",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "8px",
                          color: "#fff",
                        }}
                      />
                      <Line type="monotone" dataKey="weight" stroke="#2563eb" strokeWidth={2} dot={{ fill: "#2563eb" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Active Treatments */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3">Tratamentos Ativos</h3>
                <div className="space-y-3">
                  {treatments.map((treatment, index) => (
                    <div key={index} className="p-4 rounded-lg bg-slate-800/50 border border-white/5">
                      <h4 className="text-sm font-medium text-white mb-1">{treatment.name}</h4>
                      <p className="text-xs text-slate-400 mb-2">{treatment.dose}</p>
                      <p className="text-xs text-slate-500">
                        {treatment.start} até {treatment.end}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "adoption" && (
            <div className="text-center py-12">
              <Heart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">Animal ainda não adotado</p>
            </div>
          )}

          {activeTab === "expenses" && (
            <div>
              <div className="mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className="text-sm text-blue-400 mb-1">Total Gasto</p>
                    <p className="text-2xl font-bold text-white">
                      R$ {expenses.reduce((sum, e) => sum + e.value, 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Categoria</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Valor</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Data</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase">Registrado por</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((expense, index) => (
                      <tr key={index} className="border-b border-white/5">
                        <td className="px-4 py-3">
                          <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-medium">
                            {expense.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-white">R$ {expense.value.toFixed(2)}</td>
                        <td className="px-4 py-3 text-sm text-slate-300">{expense.date}</td>
                        <td className="px-4 py-3 text-sm text-slate-300">{expense.registeredBy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "followup" && (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">Nenhum registro de follow-up</p>
            </div>
          )}

          {activeTab === "audit" && (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">Histórico de auditoria</p>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Floating Action Button */}
      <button className="fixed bottom-8 right-8 w-14 h-14 bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg flex items-center justify-center text-white transition-all hover:scale-110">
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
