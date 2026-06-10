import { useState } from 'react';
import { Heart, TrendingUp, DollarSign, Users, Shield, ArrowUpRight, ArrowDownRight, Calendar, AlertTriangle, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function TransparencySection() {
  const [selectedPeriod, setSelectedPeriod] = useState('Abril/2026');

  // Dados totalmente estáticos para a apresentação
  const donations = [
    { donor: 'Ana ***', amount: 'R$ 500,00', date: '15/04/2026', type: 'Pix' },
    { donor: 'Doador Anônimo', amount: 'R$ 1.200,00', date: '12/04/2026', type: 'Cartão' },
    { donor: 'Carlos ***', amount: 'R$ 250,00', date: '10/04/2026', type: 'Pix' },
    { donor: 'Doador Anônimo', amount: 'R$ 800,00', date: '08/04/2026', type: 'Boleto' },
    { donor: 'Maria ***', amount: 'R$ 350,00', date: '05/04/2026', type: 'Dinheiro' }
  ];

  const expenses = [
    { description: 'Compra de Ração FinaFarina', amount: 'R$ 4.200,00', date: '14/04/2026', status: 'Pago' },
    { description: 'Cirurgia Ortopédica - Thor', amount: 'R$ 1.800,00', date: '11/04/2026', status: 'Pago' },
    { description: 'Medicamentos VetCentral', amount: 'R$ 950,00', date: '09/04/2026', status: 'Pago' },
    { description: 'Reparo Bebedouro Setor IV', amount: 'R$ 320,00', date: '06/04/2026', status: 'Pago' }
  ];

  const expenseData = [
    { category: 'Alimentação', amount: 18500 },
    { category: 'Veterinário', amount: 15200 },
    { category: 'Castrações', amount: 12800 },
    { category: 'Infraestrutura', amount: 6340 }
  ];

  const stats = [
    { icon: Heart, value: '247', label: 'Animais Atendidos', color: 'bg-rose-600/10 border-rose-500/30 text-rose-400' },
    { icon: TrendingUp, value: '127', label: 'Adoções Realizadas', color: 'bg-emerald-600/10 border-emerald-500/30 text-emerald-400' },
    { icon: AlertTriangle, value: '84', label: 'Ocorrências Resolvidas', color: 'bg-amber-600/10 border-amber-500/30 text-amber-400' },
    { icon: Users, value: '18', label: 'Voluntários Ativos', color: 'bg-purple-600/10 border-purple-500/30 text-purple-400' }
  ];

  return (
    <section id="transparency" className="py-24 bg-slate-900 border-t border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 px-4 py-1.5 rounded-full text-blue-400 font-semibold mb-4 text-sm">
              <BarChart3 className="w-4 h-4" /> 
              Prestação de Contas Pública
            </div>
            <h2 className="text-4xl font-black text-white mb-2 tracking-tighter">Portal da Transparência</h2>
            <p className="text-slate-400 max-w-2xl text-base">Confira como os recursos e doações são aplicados de forma ética.</p>
          </div>

          <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-2xl border border-white/10 shrink-0 self-start md:self-end">
            <Calendar className="w-4 h-4 text-slate-500 ml-2" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="bg-transparent text-sm font-bold text-white outline-none pr-4 cursor-pointer"
            >
              <option value="Abril/2026" className="bg-slate-950">Abril / 2026 (Atual)</option>
              <option value="Março/2026" className="bg-slate-950">Março / 2026</option>
            </select>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-blue-500/5 blur-3xl pointer-events-none"></div>
          
          <div className="flex items-center gap-4 border-b sm:border-b-0 sm:border-r border-white/5 pb-4 sm:pb-0 pr-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Total Arrecadado</span>
              <span className="text-2xl font-black text-white">R$ 52.840,00</span>
            </div>
          </div>

          <div className="flex items-center gap-4 border-b sm:border-b-0 sm:border-r border-white/5 pb-4 sm:pb-0 pr-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 shrink-0">
              <ArrowDownRight className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Total Investido</span>
              <span className="text-2xl font-black text-white">R$ 52.340,00</span>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-2 sm:pt-0">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Saldo em Caixa</span>
              <span className="text-2xl font-black text-blue-400">R$ 500,00</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat) => (
            <div key={stat.label} className={`${stat.color} bg-slate-950/40 backdrop-blur-md border p-6 rounded-2xl hover:scale-105 transition-transform duration-300 flex flex-col justify-between h-36 shadow-lg`}>
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-bold text-slate-400">{stat.label}</span>
                <stat.icon className="w-5 h-5 opacity-80" />
              </div>
              <div className="text-4xl font-black tracking-tight text-white">{stat.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          <div className="lg:col-span-7 bg-slate-950/40 backdrop-blur-md border border-white/10 p-6 md:p-8 rounded-3xl shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Distribuição de Gastos</h3>
            </div>
            <div className="w-full h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="category" stroke="#64748b" fontSize={12} fontWeight="bold" />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', color: '#fff' }} />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[8, 8, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-950/40 backdrop-blur-md border border-white/10 p-6 md:p-8 rounded-3xl shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-bold text-white">Doações Recentes</h3>
              <div className="flex items-center gap-1.5 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
                <Shield className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-[10px] text-blue-300 font-black tracking-wider uppercase">LGPD</span>
              </div>
            </div>
            <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1 scrollbar-hide">
              {donations.map((donation, index) => (
                <div key={index} className="bg-white/5 p-4 rounded-xl border border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-bold text-white block mb-0.5">{donation.donor}</span>
                    <span className="text-[11px] text-slate-500 font-medium">{donation.date} • {donation.type}</span>
                  </div>
                  <span className="text-sm font-black text-emerald-400">{donation.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-slate-950/40 backdrop-blur-md border border-white/10 p-6 md:p-8 rounded-3xl shadow-xl">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white mb-1">Livro Diário de Saídas</h3>
            <p className="text-xs text-slate-400">Detalhamento de despesas liquidadas pela coordenação.</p>
          </div>
          
          <div className="overflow-x-auto pb-4 scrollbar-hide">
            <table className="w-full text-left text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-bold">
                  <th className="pb-4 whitespace-nowrap pr-4">Descrição do Lançamento</th>
                  <th className="pb-4 text-center whitespace-nowrap px-4">Data</th>
                  <th className="pb-4 text-center whitespace-nowrap px-4">Status</th>
                  <th className="pb-4 text-right whitespace-nowrap pl-4">Valor Pago</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {expenses.map((expense, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors group">
                    <td className="py-4 font-medium text-white whitespace-nowrap pr-4">{expense.description}</td>
                    <td className="py-4 text-center text-xs text-slate-400 whitespace-nowrap px-4">{expense.date}</td>
                    <td className="py-4 text-center whitespace-nowrap px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                        {expense.status}
                      </span>
                    </td>
                    <td className="py-4 text-right font-black text-rose-400 whitespace-nowrap pl-4">{expense.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </section>
  );
}