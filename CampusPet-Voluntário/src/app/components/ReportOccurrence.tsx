import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Heart, AlertCircle, ShoppingBag, Droplet, PawPrint, MoreHorizontal, Camera, MapPin, Check } from "lucide-react";

export function ReportOccurrence() {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [observations, setObservations] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const occurrenceTypes = [
    { id: "injured", icon: Heart, label: "Animal ferido", color: "rose" },
    { id: "suffering", icon: AlertCircle, label: "Animal em sofrimento", color: "rose" },
    { id: "food", icon: ShoppingBag, label: "Falta de ração", color: "amber" },
    { id: "water", icon: Droplet, label: "Bebedouro danificado", color: "amber" },
    { id: "abandon", icon: PawPrint, label: "Abandono de novos animais", color: "blue" },
    { id: "other", icon: MoreHorizontal, label: "Outro", color: "slate" },
  ];

  const colorClasses = {
    rose: "bg-rose-600/20 border-rose-600/30 text-rose-400",
    amber: "bg-amber-600/20 border-amber-600/30 text-amber-400",
    blue: "bg-blue-600/20 border-blue-600/30 text-blue-400",
    slate: "bg-slate-600/20 border-slate-600/30 text-slate-600 dark:text-slate-400",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen max-w-[390px] mx-auto px-6 bg-white dark:bg-slate-950">
        <div className="w-20 h-20 rounded-full bg-emerald-400/20 border-2 border-emerald-400 flex items-center justify-center mb-6">
          <Check size={40} className="text-emerald-400" />
        </div>
        <h1 className="text-2xl text-slate-900 dark:text-white mb-2 text-center">Gestor notificado!</h1>
        <p className="text-slate-600 dark:text-slate-400 text-center mb-8">
          A ocorrência foi reportada e o gestor será notificado imediatamente.
        </p>
        <button
          onClick={() => navigate("/")}
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-slate-900 dark:text-white rounded-lg transition-colors"
        >
          Voltar ao Início
        </button>
      </div>
    );
  }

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
        <h1 className="text-xl text-slate-900 dark:text-white">Reportar Ocorrência</h1>
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-6 pb-24">
        {/* Occurrence Type Selector */}
        <div className="mb-6">
          <h2 className="text-lg text-slate-900 dark:text-white mb-4">Tipo de Ocorrência</h2>
          <div className="grid grid-cols-2 gap-3">
            {occurrenceTypes.map((type) => {
              const Icon = type.icon;
              const isSelected = selectedType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setSelectedType(type.id)}
                  className={`h-28 p-4 rounded-xl border transition-all flex flex-col items-center justify-center gap-2 ${
                    isSelected
                      ? colorClasses[type.color as keyof typeof colorClasses]
                      : "bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                  }`}
                >
                  <Icon size={28} />
                  <span className="text-sm text-center">{type.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Location */}
        <div className="mb-6">
          <h2 className="text-lg text-slate-900 dark:text-white mb-4">Localização</h2>
          <div className="p-4 bg-slate-50 dark:bg-white/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-xl flex items-center gap-3">
            <MapPin size={20} className="text-blue-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-slate-900 dark:text-white text-sm">Biblioteca - Lateral</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">Auto-detectado</p>
            </div>
            <button
              type="button"
              className="px-3 py-1 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition-colors text-sm"
            >
              Alterar
            </button>
          </div>
        </div>

        {/* Photo */}
        <div className="mb-6">
          <h2 className="text-lg text-slate-900 dark:text-white mb-4">Foto (opcional)</h2>
          <button
            type="button"
            className="w-full h-32 bg-slate-50 dark:bg-white/5 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <Camera size={32} className="text-slate-600 dark:text-slate-400" />
            <span className="text-sm text-slate-600 dark:text-slate-400">Adicionar foto</span>
          </button>
        </div>

        {/* Observations */}
        <div className="mb-6">
          <h2 className="text-lg text-slate-900 dark:text-white mb-4">Observações</h2>
          <textarea
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            placeholder="Descreva os detalhes da ocorrência..."
            className="w-full h-32 px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
            required
          />
        </div>
      </form>

      {/* Sticky Bottom Button */}
      <div className="fixed bottom-20 left-0 right-0 max-w-[390px] mx-auto px-4 pb-4 bg-gradient-to-t from-white dark:from-slate-950 via-white dark:via-slate-950 to-transparent pt-4">
        <button
          onClick={handleSubmit}
          disabled={!selectedType}
          className="w-full h-12 bg-rose-400 hover:bg-rose-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 rounded-lg transition-colors font-medium"
        >
          Reportar Agora
        </button>
      </div>
    </div>
  );
}
