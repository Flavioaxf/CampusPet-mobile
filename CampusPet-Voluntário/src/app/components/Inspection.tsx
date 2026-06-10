import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, MapPin, AlertTriangle } from "lucide-react";

export function Inspection() {
  const navigate = useNavigate();
  const [selectedPoint, setSelectedPoint] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    feeding: false,
    water: false,
    cleaning: false,
    maintenance: false,
    observations: "",
  });

  const feedingPoints = [
    { id: 1, name: "Ponto Central - Praça", lastInspection: "3h atrás", warning: false },
    { id: 2, name: "Biblioteca - Lateral", lastInspection: "26h atrás", warning: true },
    { id: 3, name: "Bloco A - Fundos", lastInspection: "5h atrás", warning: false },
    { id: 4, name: "Estacionamento Sul", lastInspection: "8h atrás", warning: false },
  ];

  const handleSubmit = () => {
    setSelectedPoint(null);
    setFormData({ feeding: false, water: false, cleaning: false, maintenance: false, observations: "" });
    alert("Vistoria registrada com sucesso!");
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-white/10 px-4 py-4 flex items-center gap-3 z-10">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-slate-50 dark:bg-white/5 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-slate-900 dark:text-white" />
        </button>
        <h1 className="text-xl text-slate-900 dark:text-white">Registrar Vistoria</h1>
      </div>

      <div className="px-4 py-6 pb-24">
        {/* Map Snapshot */}
        <div className="mb-6">
          <div className="h-48 bg-gradient-to-br from-blue-900/20 to-slate-800 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-center relative overflow-hidden">
            <MapPin size={40} className="text-blue-400" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_50%)]" />
          </div>
        </div>

        <h2 className="text-lg text-slate-900 dark:text-white mb-4">Pontos de Alimentação</h2>

        {/* Feeding Points List */}
        <div className="space-y-3">
          {feedingPoints.map((point) => (
            <button
              key={point.id}
              onClick={() => setSelectedPoint(point.id)}
              className="w-full p-4 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-all text-left"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-slate-900 dark:text-white">{point.name}</h3>
                {point.warning && (
                  <AlertTriangle size={20} className="text-amber-400 flex-shrink-0" />
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Última vistoria: {point.lastInspection}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Sheet */}
      {selectedPoint && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end"
          onClick={() => setSelectedPoint(null)}
        >
          <div
            className="w-full max-w-[390px] mx-auto bg-slate-100 dark:bg-slate-900 rounded-t-2xl p-6 pb-8 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto mb-6" />
            <h2 className="text-xl text-slate-900 dark:text-white mb-6">
              {feedingPoints.find(p => p.id === selectedPoint)?.name}
            </h2>

            {/* Checkboxes */}
            <div className="space-y-4 mb-6">
              <label className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={formData.feeding}
                  onChange={(e) => setFormData({ ...formData, feeding: e.target.checked })}
                  className="w-5 h-5 rounded border-white/20 bg-slate-50 dark:bg-white/5 text-blue-600 focus:ring-2 focus:ring-blue-600"
                />
                <span className="text-slate-900 dark:text-white">Alimentação realizada</span>
              </label>

              <label className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={formData.water}
                  onChange={(e) => setFormData({ ...formData, water: e.target.checked })}
                  className="w-5 h-5 rounded border-white/20 bg-slate-50 dark:bg-white/5 text-blue-600 focus:ring-2 focus:ring-blue-600"
                />
                <span className="text-slate-900 dark:text-white">Troca de água</span>
              </label>

              <label className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={formData.cleaning}
                  onChange={(e) => setFormData({ ...formData, cleaning: e.target.checked })}
                  className="w-5 h-5 rounded border-white/20 bg-slate-50 dark:bg-white/5 text-blue-600 focus:ring-2 focus:ring-blue-600"
                />
                <span className="text-slate-900 dark:text-white">Limpeza</span>
              </label>

              <label className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={formData.maintenance}
                  onChange={(e) => setFormData({ ...formData, maintenance: e.target.checked })}
                  className="w-5 h-5 rounded border-white/20 bg-slate-50 dark:bg-white/5 text-blue-600 focus:ring-2 focus:ring-blue-600"
                />
                <span className="text-slate-900 dark:text-white">Manutenção</span>
              </label>
            </div>

            {/* Date/Time */}
            <div className="mb-4">
              <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Data/Hora</label>
              <input
                type="datetime-local"
                defaultValue={new Date().toISOString().slice(0, 16)}
                className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* Observations */}
            <div className="mb-6">
              <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Observações (opcional)</label>
              <textarea
                value={formData.observations}
                onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
                placeholder="Adicione observações sobre a vistoria..."
                className="w-full h-24 px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
              />
            </div>

            <button
              onClick={handleSubmit}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-slate-900 dark:text-white rounded-lg transition-colors"
            >
              Registrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
