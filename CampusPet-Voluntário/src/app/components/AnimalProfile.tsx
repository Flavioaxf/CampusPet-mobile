import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Plus } from "lucide-react";

export function AnimalProfile() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("Saúde");
  const [showBottomSheet, setShowBottomSheet] = useState(false);

  const tabs = ["Saúde", "Adoção", "Despesas", "Follow-up"];

  const vaccines = [
    { name: "V10", date: "15/01/2026", next: "15/04/2026" },
    { name: "Antirrábica", date: "20/12/2025", next: "20/12/2026" },
  ];

  const treatments = [
    { name: "Antibiótico - Amoxicilina", period: "7 dias", status: "Em andamento" },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Header with Hero Image */}
      <div className="relative h-64">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-300 to-slate-400 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center text-6xl">
          🐕
        </div>
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 p-2 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm rounded-lg hover:bg-white dark:hover:bg-slate-950 transition-colors"
        >
          <ArrowLeft size={24} className="text-slate-900 dark:text-white" />
        </button>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-white dark:from-slate-950 to-transparent p-4">
          <h1 className="text-2xl text-slate-900 dark:text-white mb-2">Rex</h1>
          <span className="inline-block px-3 py-1 bg-emerald-400/20 border border-emerald-400/30 rounded-full text-xs text-emerald-600 dark:text-emerald-400">
            Em cuidado
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-white/10 z-10">
        <div className="flex overflow-x-auto scrollbar-hide">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 min-w-[80px] px-4 py-3 text-sm whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:text-slate-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6 pb-24">
        {activeTab === "Saúde" && (
          <div className="space-y-6">
            {/* Vaccines */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg text-slate-900 dark:text-white">Vacinas</h2>
                <button
                  onClick={() => setShowBottomSheet(true)}
                  className="p-2 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="space-y-3">
                {vaccines.map((vaccine, index) => (
                  <div
                    key={index}
                    className="p-4 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl"
                  >
                    <h3 className="text-slate-900 dark:text-white mb-2">{vaccine.name}</h3>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600 dark:text-slate-400">Aplicada: {vaccine.date}</span>
                      <span className="text-blue-400">Próxima: {vaccine.next}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Castration */}
            <div>
              <h2 className="text-lg text-slate-900 dark:text-white mb-3">Castração</h2>
              <div className="p-4 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-900 dark:text-white mb-1">Status atual</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Não castrado</p>
                  </div>
                  <button className="px-4 py-2 bg-amber-400/20 border border-amber-400/30 text-amber-400 rounded-lg hover:bg-amber-400/30 transition-colors text-sm">
                    Propor alteração
                  </button>
                </div>
              </div>
            </div>

            {/* Weight */}
            <div>
              <h2 className="text-lg text-slate-900 dark:text-white mb-3">Histórico de Peso</h2>
              <div className="p-4 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl">
                <div className="h-24 flex items-end justify-between gap-2">
                  {[12, 13, 14, 13.5, 15].map((weight, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-blue-600/30 rounded-t" style={{ height: `${weight * 4}px` }} />
                      <span className="text-xs text-slate-600 dark:text-slate-400">{weight}kg</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Treatments */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg text-slate-900 dark:text-white">Tratamentos Ativos</h2>
                <button
                  onClick={() => setShowBottomSheet(true)}
                  className="p-2 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="space-y-3">
                {treatments.map((treatment, index) => (
                  <div
                    key={index}
                    className="p-4 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl"
                  >
                    <h3 className="text-slate-900 dark:text-white mb-2">{treatment.name}</h3>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600 dark:text-slate-400">Período: {treatment.period}</span>
                      <span className="text-blue-400">{treatment.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "Adoção" && (
          <div className="text-center py-12">
            <p className="text-slate-600 dark:text-slate-400">Informações de adoção em breve</p>
          </div>
        )}

        {activeTab === "Despesas" && (
          <div className="text-center py-12">
            <p className="text-slate-600 dark:text-slate-400">Histórico de despesas em breve</p>
          </div>
        )}

        {activeTab === "Follow-up" && (
          <div className="text-center py-12">
            <p className="text-slate-600 dark:text-slate-400">Registros de follow-up em breve</p>
          </div>
        )}
      </div>

      {/* Bottom Sheet */}
      {showBottomSheet && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end"
          onClick={() => setShowBottomSheet(false)}
        >
          <div
            className="w-full max-w-[390px] mx-auto bg-slate-100 dark:bg-slate-900 rounded-t-2xl p-6 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto mb-6" />
            <h2 className="text-xl text-slate-900 dark:text-white mb-4">Adicionar Vacina</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Nome da vacina"
                className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <input
                type="date"
                className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-slate-900 dark:text-white rounded-lg transition-colors">
                Registrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
