import { useState, useEffect } from "react";
import { DollarSign, ArrowUpRight, ArrowDownRight, Heart, TrendingUp, AlertTriangle, Users, ShieldCheck, Loader2 } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";

export function TransparencySection() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalArrecadado: 0,
    totalInvestido: 0,
    saldoEmCaixa: 0,
    animaisAtendidos: 0,
    adocoesRealizadas: 0,
    voluntariosAtivos: 0,
  });

  const [recentDonations, setRecentDonations] = useState<any[]>([]);
  const [expensesByCategory, setExpensesByCategory] = useState<any[]>([]);

  useEffect(() => {
    const fetchPortalData = async () => {
      setLoading(true);
      try {
        // 1. Buscar Doações (Total Arrecadado)
        const snapDoacoes = await getDocs(collection(db, 'doacoes'));
        let arrecadado = 0;
        const doacoesList: any[] = [];
        
        snapDoacoes.forEach(doc => {
          const d = doc.data();
          arrecadado += Number(d.value) || 0;
          doacoesList.push({ id: doc.id, ...d });
        });

        // Ordenar doações por data e pegar as mais recentes
        doacoesList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setRecentDonations(doacoesList);

        // 2. Buscar Despesas (Total Investido e Categorias)
        const snapDespesas = await getDocs(collection(db, 'despesas'));
        let investido = 0;
        const categoriasMap: Record<string, number> = {};

        snapDespesas.forEach(doc => {
          const d = doc.data();
          const valor = Number(d.value) || 0;
          investido += valor;
          
          const cat = d.category || "Outros";
          categoriasMap[cat] = (categoriasMap[cat] || 0) + valor;
        });

        // Transformar o mapa de categorias num array para o gráfico
        const despesasGrafico = Object.entries(categoriasMap).map(([name, value]) => ({
          name, value
        })).sort((a, b) => b.value - a.value); // Ordena do maior para o menor gasto
        
        setExpensesByCategory(despesasGrafico);

        // 3. Buscar Animais (Atendidos e Adoções)
        const snapAnimais = await getDocs(collection(db, 'animais'));
        const totalAnimais = snapAnimais.size;
        let adocoes = 0;
        snapAnimais.forEach(doc => {
          if (doc.data().status === "Adotado") adocoes++;
        });

        // 4. Buscar Voluntários Ativos
        const snapVoluntarios = await getDocs(collection(db, 'voluntarios'));
        let ativos = 0;
        snapVoluntarios.forEach(doc => {
          if (doc.data().status === "Ativo") ativos++;
        });

        // Atualizar todos os estados
        setStats({
          totalArrecadado: arrecadado,
          totalInvestido: investido,
          saldoEmCaixa: arrecadado - investido,
          animaisAtendidos: totalAnimais,
          adocoesRealizadas: adocoes,
          voluntariosAtivos: ativos
        });

      } catch (error) {
        console.error("Erro ao carregar dados do portal:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPortalData();
  }, []);

  // Função para formatar moeda
  const formatCurrency = (value: number) => `R$ ${value.toFixed(2).replace('.', ',')}`;

  // Função para aplicar máscara de privacidade no nome do doador (LGPD)
  const maskDonorName = (name: string) => {
    if (!name || name === "Anónimo" || name.toLowerCase().includes("anônimo")) return "Doador Anónimo";
    const parts = name.split(" ");
    return `${parts[0]} ***`; // Exibe apenas o primeiro nome e esconde o sobrenome
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white py-16 px-6 relative overflow-hidden">
      {/* Elementos Decorativos de Fundo */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-10">
        
        {/* CABEÇALHO */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-4">
            <TrendingUp className="w-4 h-4" /> Prestação de Contas Pública
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">Portal da Transparência</h1>
              <p className="text-slate-400 text-lg">Confira como os recursos e doações são aplicados de forma ética.</p>
            </div>
            <select className="bg-slate-900 border border-white/10 text-white px-4 py-2.5 rounded-xl outline-none focus:border-blue-500">
              <option>Período Total</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="text-slate-400 font-medium animate-pulse">A sincronizar dados públicos...</p>
          </div>
        ) : (
          <>
            {/* CARDS FINANCEIROS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-white/10 transition-colors">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center"><ArrowUpRight className="w-6 h-6" /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Arrecadado</p>
                    <h3 className="text-3xl font-black text-white">{formatCurrency(stats.totalArrecadado)}</h3>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-white/10 transition-colors">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center"><ArrowDownRight className="w-6 h-6" /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Investido</p>
                    <h3 className="text-3xl font-black text-white">{formatCurrency(stats.totalInvestido)}</h3>
                  </div>
                </div>
              </div>

              <div className="bg-blue-600/10 backdrop-blur-xl border border-blue-500/20 rounded-3xl p-6 relative overflow-hidden">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center"><DollarSign className="w-6 h-6" /></div>
                  <div>
                    <p className="text-[10px] font-black text-blue-400/80 uppercase tracking-widest">Saldo em Caixa</p>
                    <h3 className="text-3xl font-black text-blue-400">{formatCurrency(stats.saldoEmCaixa)}</h3>
                  </div>
                </div>
              </div>
            </div>

            {/* CARDS DE IMPACTO (Métricas Menores) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-900/50 backdrop-blur-md border border-rose-500/10 rounded-2xl p-5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-slate-400">Animais Atendidos</span>
                  <Heart className="w-4 h-4 text-rose-500" />
                </div>
                <p className="text-3xl font-black text-white">{stats.animaisAtendidos}</p>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-md border border-emerald-500/10 rounded-2xl p-5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-slate-400">Adoções Realizadas</span>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-3xl font-black text-white">{stats.adocoesRealizadas}</p>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-md border border-amber-500/10 rounded-2xl p-5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-slate-400">Ocorrências Solucionadas</span>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-3xl font-black text-white">84</p> {/* Dado estático ou pode ser atualizado se tiver essa tabela */}
              </div>

              <div className="bg-slate-900/50 backdrop-blur-md border border-purple-500/10 rounded-2xl p-5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-slate-400">Voluntários Ativos</span>
                  <Users className="w-4 h-4 text-purple-500" />
                </div>
                <p className="text-3xl font-black text-white">{stats.voluntariosAtivos}</p>
              </div>
            </div>

            {/* SEÇÃO INFERIOR: GRÁFICO E LISTA */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Gráfico de Despesas (Simulado com Barras CSS Baseado em Dados Reais) */}
              <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-3xl p-8">
                <h3 className="text-xl font-bold text-white mb-6">Distribuição de Gastos</h3>
                <div className="h-64 flex items-end gap-4">
                  {expensesByCategory.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-sm text-slate-500">Sem gastos registados.</div>
                  ) : (
                    expensesByCategory.slice(0, 4).map((item, idx) => {
                      const maxVal = expensesByCategory[0].value;
                      const heightPercent = Math.max((item.value / maxVal) * 100, 10); // Min height 10%
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center justify-end gap-3 h-full group">
                          <span className="text-xs font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">R$ {item.value}</span>
                          <div 
                            style={{ height: `${heightPercent}%` }} 
                            className="w-full bg-blue-500/80 hover:bg-blue-400 rounded-t-lg transition-all"
                          ></div>
                          <span className="text-[10px] font-bold text-slate-500 text-center truncate w-full px-1">{item.name}</span>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>

              {/* Lista de Doações Recentes */}
              <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-3xl p-8 flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">Doações Recentes</h3>
                  <span className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md text-[10px] font-black uppercase tracking-widest">
                    <ShieldCheck className="w-3.5 h-3.5" /> Proteção LGPD
                  </span>
                </div>
                
                <div className="flex-1 overflow-y-auto pr-2 space-y-3 max-h-72 custom-scrollbar">
                  {recentDonations.length === 0 ? (
                    <div className="text-center py-10 text-slate-500">Nenhuma doação recente encontrada.</div>
                  ) : (
                    recentDonations.map((donation, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-slate-950/50 border border-white/5 rounded-xl">
                        <div>
                          <p className="font-bold text-white">{maskDonorName(donation.donor)}</p>
                          <p className="text-xs text-slate-500 mt-1">{donation.date.split('-').reverse().join('/')} • {donation.method}</p>
                        </div>
                        <span className="font-black text-emerald-400">{formatCurrency(donation.value)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </>
        )}
      </div>
    </div>
  );
}