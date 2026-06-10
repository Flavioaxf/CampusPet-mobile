import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Shield, DollarSign, TrendingUp, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { motion } from "motion/react";

interface Donation {
  id: number;
  donor: string;
  amount: number;
  method: string;
  date: string;
  status: "confirmada" | "pendente" | "estornada";
}

const donations: Donation[] = [
  { id: 1, donor: "Ana ***", amount: 150, method: "PIX", date: "22/04/2026", status: "confirmada" },
  { id: 2, donor: "Carlos ***", amount: 200, method: "Dinheiro", date: "21/04/2026", status: "confirmada" },
  { id: 3, donor: "Doador Anônimo", amount: 50, method: "PIX", date: "20/04/2026", status: "pendente" },
  { id: 4, donor: "Maria ***", amount: 300, method: "PIX", date: "19/04/2026", status: "confirmada" },
  { id: 5, donor: "Pedro ***", amount: 100, method: "Ração (20kg)", date: "18/04/2026", status: "confirmada" },
  { id: 6, donor: "Julia ***", amount: 250, method: "PIX", date: "17/04/2026", status: "estornada" },
];

const summary = {
  total: donations.filter((d) => d.status === "confirmada").reduce((sum, d) => sum + d.amount, 0),
  pending: donations.filter((d) => d.status === "pendente").reduce((sum, d) => sum + d.amount, 0),
  refunded: donations.filter((d) => d.status === "estornada").reduce((sum, d) => sum + d.amount, 0),
};

export function Donations() {
  const [filteredDonations] = useState(donations);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<number | null>(null);
  const [refundReason, setRefundReason] = useState("");

  const handleConfirm = (id: number) => {
    console.log("Confirmar doação:", id);
  };

  const handleRefundClick = (id: number) => {
    setSelectedDonation(id);
    setShowRefundModal(true);
  };

  const handleRefundConfirm = () => {
    if (refundReason.length >= 10 && selectedDonation) {
      console.log("Estornar doação:", selectedDonation, refundReason);
      setShowRefundModal(false);
      setRefundReason("");
      setSelectedDonation(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Doações</h1>
          <p className="text-slate-400">Gestão financeira de doações recebidas</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <Shield className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-medium text-blue-400">LGPD Protegido</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard hover delay={0.1}>
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-lg bg-emerald-500/10">
                <TrendingUp className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">R$ {summary.total.toFixed(2)}</h3>
            <p className="text-sm text-slate-400">Total Recebido</p>
          </div>
        </GlassCard>

        <GlassCard hover delay={0.2}>
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-lg bg-amber-500/10">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">R$ {summary.pending.toFixed(2)}</h3>
            <p className="text-sm text-slate-400">Total Pendente</p>
          </div>
        </GlassCard>

        <GlassCard hover delay={0.3}>
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-lg bg-rose-500/10">
                <XCircle className="w-6 h-6 text-rose-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">R$ {summary.refunded.toFixed(2)}</h3>
            <p className="text-sm text-slate-400">Estornos</p>
          </div>
        </GlassCard>
      </div>

      {/* Filters */}
      <GlassCard>
        <div className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="date"
                className="w-full px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select className="px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todos métodos</option>
              <option value="pix">PIX</option>
              <option value="dinheiro">Dinheiro</option>
              <option value="racao">Ração</option>
              <option value="outro">Outro</option>
            </select>
            <select className="px-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Todos status</option>
              <option value="confirmada">Confirmada</option>
              <option value="pendente">Pendente</option>
              <option value="estornada">Estornada</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Donations Table */}
      <GlassCard delay={0.4}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Doador</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Valor</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Método</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Data</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonations.map((donation, index) => (
                <motion.tr
                  key={donation.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.05 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-blue-400" />
                      <span className="text-sm text-white">{donation.donor}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-white font-medium">
                    {donation.method.includes("kg") ? donation.method : `R$ ${donation.amount.toFixed(2)}`}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">{donation.method.replace(/\s*\(.*?\)\s*/g, '')}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{donation.date}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        donation.status === "confirmada"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : donation.status === "pendente"
                          ? "bg-amber-500/20 text-amber-400"
                          : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {donation.status === "pendente" && (
                        <button
                          onClick={() => handleConfirm(donation.id)}
                          className="px-3 py-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded transition-colors"
                        >
                          Confirmar
                        </button>
                      )}
                      {donation.status === "confirmada" && (
                        <button
                          onClick={() => handleRefundClick(donation.id)}
                          className="px-3 py-1 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded transition-colors"
                        >
                          Estornar
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Refund Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            <GlassCard>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-4">Motivo do Estorno</h3>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Digite o motivo do estorno (mínimo 10 caracteres)..."
                  className="w-full h-32 px-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                />
                <p className="text-xs text-slate-500 mt-2">{refundReason.length}/10 caracteres</p>
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => {
                      setShowRefundModal(false);
                      setRefundReason("");
                      setSelectedDonation(null);
                    }}
                    className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleRefundConfirm}
                    disabled={refundReason.length < 10}
                    className="flex-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                  >
                    Confirmar Estorno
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
