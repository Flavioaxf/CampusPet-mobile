import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { CheckCircle, XCircle, Clock, FileEdit, Syringe, DollarSign, Skull } from "lucide-react";
import { motion } from "motion/react";

interface PendingItem {
  id: number;
  type: "edit" | "castration" | "donation" | "death";
  typeLabel: string;
  animalName?: string;
  animalPhoto?: string;
  volunteer: string;
  timestamp: string;
  before?: string;
  after?: string;
  details?: string;
}

const pendingItems: PendingItem[] = [
  {
    id: 1,
    type: "edit",
    typeLabel: "Edição de Animal",
    animalName: "Rex",
    animalPhoto: "🐕",
    volunteer: "Maria Santos",
    timestamp: "2h atrás",
    before: "Peso: 8.5kg",
    after: "Peso: 9.1kg",
  },
  {
    id: 2,
    type: "castration",
    typeLabel: "Status de Castração",
    animalName: "Luna",
    animalPhoto: "🐱",
    volunteer: "Carlos Souza",
    timestamp: "5h atrás",
    before: "Não castrada",
    after: "Castrada (realizado em 20/04/2026)",
  },
  {
    id: 3,
    type: "donation",
    typeLabel: "Doação",
    volunteer: "Ana Costa",
    timestamp: "1d atrás",
    details: "PIX - R$ 150,00 - Doador Anônimo",
  },
  {
    id: 4,
    type: "edit",
    typeLabel: "Edição de Animal",
    animalName: "Bob",
    animalPhoto: "🐕",
    volunteer: "Pedro Lima",
    timestamp: "3d 2h atrás",
    before: "Status: Em cuidado",
    after: "Status: Para Adoção",
  },
  {
    id: 5,
    type: "death",
    typeLabel: "Registro de Óbito",
    animalName: "Mel",
    animalPhoto: "🐱",
    volunteer: "Julia Rocha",
    timestamp: "4h atrás",
    details: "Data: 22/04/2026 - Causa: Natural",
  },
];

const typeIcons = {
  edit: FileEdit,
  castration: Syringe,
  donation: DollarSign,
  death: Skull,
};

const typeBgColors = {
  edit: "bg-blue-500/10",
  castration: "bg-purple-500/10",
  donation: "bg-emerald-500/10",
  death: "bg-rose-500/10",
};

const typeTextColors = {
  edit: "text-blue-400",
  castration: "text-purple-400",
  donation: "text-emerald-400",
  death: "text-rose-400",
};

export function Approvals() {
  const [items, setItems] = useState(pendingItems);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const handleApprove = (id: number) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleRejectClick = (id: number) => {
    setSelectedItem(id);
    setShowRejectModal(true);
  };

  const handleRejectConfirm = () => {
    if (rejectionReason.length >= 10 && selectedItem) {
      setItems(items.filter((item) => item.id !== selectedItem));
      setShowRejectModal(false);
      setRejectionReason("");
      setSelectedItem(null);
    }
  };

  const isUrgent = (timestamp: string) => timestamp.includes("3d") || timestamp.includes("4d");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Aprovação de Pendências</h1>
        <p className="text-slate-400">{items.length} itens aguardando aprovação</p>
      </div>

      {items.length === 0 ? (
        <GlassCard>
          <div className="p-12 text-center">
            <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Tudo em dia!</h3>
            <p className="text-slate-400">Nenhuma pendência no momento</p>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => {
            const Icon = typeIcons[item.type];
            const bgColor = typeBgColors[item.type];
            const textColor = typeTextColors[item.type];
            const urgent = isUrgent(item.timestamp);

            return (
              <GlassCard key={item.id} delay={index * 0.05}>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-6 ${
                    urgent ? "border-l-4 border-amber-500 shadow-[0_0_24px_rgba(251,191,36,0.2)]" : ""
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${bgColor}`}>
                        <Icon className={`w-6 h-6 ${textColor}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold text-white">{item.typeLabel}</h3>
                          {urgent && (
                            <span className="px-2 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium">
                              Urgente
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>Por: {item.volunteer}</span>
                          <span>•</span>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {item.timestamp}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {item.animalName && (
                    <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-slate-800/30">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-3xl">
                        {item.animalPhoto}
                      </div>
                      <span className="text-white font-medium">{item.animalName}</span>
                    </div>
                  )}

                  {item.before && item.after && (
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-4 rounded-lg bg-slate-800/30 border border-rose-500/20">
                        <p className="text-xs text-slate-500 mb-1">Antes</p>
                        <p className="text-sm text-slate-300">{item.before}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-slate-800/30 border border-emerald-500/20">
                        <p className="text-xs text-slate-500 mb-1">Depois</p>
                        <p className="text-sm text-slate-300">{item.after}</p>
                      </div>
                    </div>
                  )}

                  {item.details && (
                    <div className="mb-4 p-4 rounded-lg bg-slate-800/30">
                      <p className="text-sm text-slate-300">{item.details}</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApprove(item.id)}
                      className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center justify-center gap-2 transition-colors"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Aprovar
                    </button>
                    <button
                      onClick={() => handleRejectClick(item.id)}
                      className="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg flex items-center justify-center gap-2 transition-colors"
                    >
                      <XCircle className="w-5 h-5" />
                      Rejeitar
                    </button>
                  </div>
                </motion.div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            <GlassCard>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-4">Motivo da Rejeição</h3>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Digite o motivo da rejeição (mínimo 10 caracteres)..."
                  className="w-full h-32 px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                />
                <p className="text-xs text-slate-500 mt-2">
                  {rejectionReason.length}/10 caracteres
                </p>
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => {
                      setShowRejectModal(false);
                      setRejectionReason("");
                      setSelectedItem(null);
                    }}
                    className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleRejectConfirm}
                    disabled={rejectionReason.length < 10}
                    className="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                  >
                    Confirmar Rejeição
                  </button>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </div>
  );
}
