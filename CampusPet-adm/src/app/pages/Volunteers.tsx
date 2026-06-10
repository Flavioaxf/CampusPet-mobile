import { useState } from "react";
import { GlassCard } from "../components/GlassCard";
import { Plus, Mail, Edit, UserX, Send } from "lucide-react";
import { motion } from "motion/react";

interface Volunteer {
  id: number;
  name: string;
  email: string;
  status: "Ativo" | "Inativo";
  lastLogin: string;
}

const volunteers: Volunteer[] = [
  { id: 1, name: "Maria Santos", email: "maria.santos@email.com", status: "Ativo", lastLogin: "22/04/2026" },
  { id: 2, name: "Carlos Souza", email: "carlos.souza@email.com", status: "Ativo", lastLogin: "21/04/2026" },
  { id: 3, name: "Ana Costa", email: "ana.costa@email.com", status: "Ativo", lastLogin: "20/04/2026" },
  { id: 4, name: "Pedro Lima", email: "pedro.lima@email.com", status: "Inativo", lastLogin: "15/03/2026" },
  { id: 5, name: "Julia Rocha", email: "julia.rocha@email.com", status: "Ativo", lastLogin: "22/04/2026" },
];

export function Volunteers() {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  const handleSendInvite = () => {
    if (inviteEmail) {
      console.log("Enviar convite para:", inviteEmail);
      setShowInviteModal(false);
      setInviteEmail("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Gestão de Voluntários</h1>
          <p className="text-slate-400">{volunteers.length} voluntários cadastrados</p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Convidar Voluntário
        </button>
      </div>

      {/* Volunteers Table */}
      <GlassCard delay={0.1}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Nome</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Último Login</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody>
              {volunteers.map((volunteer, index) => (
                <motion.tr
                  key={volunteer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                  className={`border-b border-white/5 hover:bg-white/5 transition-colors ${
                    volunteer.status === "Inativo" ? "opacity-50" : ""
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                        {volunteer.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <span className="text-sm font-medium text-white">{volunteer.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">{volunteer.email}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        volunteer.status === "Ativo"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-slate-500/20 text-slate-400"
                      }`}
                    >
                      {volunteer.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">{volunteer.lastLogin}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 hover:bg-slate-700/50 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-2 hover:bg-rose-500/20 rounded-lg text-slate-400 hover:text-rose-400 transition-colors">
                        <UserX className="w-4 h-4" />
                      </button>
                      <button className="p-2 hover:bg-blue-500/20 rounded-lg text-slate-400 hover:text-blue-400 transition-colors">
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            <GlassCard>
              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-4">Convidar Voluntário</h3>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="voluntario@email.com"
                      className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowInviteModal(false);
                      setInviteEmail("");
                    }}
                    className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSendInvite}
                    disabled={!inviteEmail}
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Enviar Convite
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
