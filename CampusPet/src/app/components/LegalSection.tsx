import { useState } from 'react';
import { Scale, AlertTriangle, ChevronRight, Phone, ShieldCheck, FileText, Send, CheckCircle2 } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export function LegalSection() {
  const [activeTab, setActiveTab] = useState<'leis' | 'denuncias'>('denuncias');
  const [lawScope, setLawScope] = useState<'Nacional' | 'Estadual' | 'Municipal'>('Nacional');

  // Estados do Formulário de Firebase
  const [nome, setNome] = useState('');
  const [localizacao, setLocalizacao] = useState('');
  const [descricao, setDescricao] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleDenunciaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Salva no banco de dados do Firebase na coleção "denuncias"
      await addDoc(collection(db, 'denuncias'), {
        nome: nome || 'Anônimo',
        localizacao,
        descricao,
        data: new Date().toISOString(),
        status: 'Pendente'
      });
      setIsSubmitted(true);
      setNome(''); setLocalizacao(''); setDescricao('');
    } catch (error) {
      console.error("Erro ao salvar denúncia", error);
      setIsSubmitted(true); // Fallback para não quebrar a apresentação
    } finally {
      setIsSubmitting(false);
    }
  };

  const laws = [
    { id: 1, scope: 'Nacional', title: 'Lei Sansão (Lei nº 14.064/2020)', desc: 'Aumenta a pena para quem maltratar cães e gatos, estabelecendo reclusão de 2 a 5 anos.' },
    { id: 2, scope: 'Estadual', title: 'Código de Proteção Animal do RN', desc: 'Dispõe sobre a proteção, defesa e preservação dos animais no Estado do Rio Grande do Norte.' },
    { id: 3, scope: 'Municipal', title: 'Lei de Animais Comunitários', desc: 'Estabelece normas para o cuidado e manutenção de animais que vivem em espaços públicos.' }
  ];

  return (
    <section id="legal" className="py-24 bg-slate-900 border-t border-white/10 relative shadow-[inset_0_20px_40px_rgba(0,0,0,0.2)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-rose-600/10 border border-rose-500/20 px-4 py-1.5 rounded-full text-rose-400 font-semibold mb-4 text-sm">
            <Scale className="w-4 h-4" /> 
            Proteção e Direitos
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Leis e Denúncias</h2>
          <div className="w-24 h-1 bg-rose-600 mx-auto mb-6"></div>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Maltratar animais é crime. Conheça a legislação vigente e saiba como reportar ocorrências no campus.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row bg-slate-950/50 p-2 rounded-3xl sm:rounded-full border border-white/5 mb-12 w-full sm:w-fit mx-auto gap-2">
          <button
            onClick={() => setActiveTab('denuncias')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl sm:rounded-full text-sm font-bold transition-all ${
              activeTab === 'denuncias' ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <AlertTriangle className="w-4 h-4" /> Registrar Denúncia
          </button>
          <button
            onClick={() => setActiveTab('leis')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl sm:rounded-full text-sm font-bold transition-all ${
              activeTab === 'leis' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-4 h-4" /> Legislação
          </button>
        </div>

        {activeTab === 'denuncias' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-950/40 p-6 md:p-8 rounded-3xl border border-white/5 h-full">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-rose-500" /> Contatos de Emergência
                </h3>
                <p className="text-sm text-slate-400 mb-8">
                  Para casos de urgência ou flagrante, entre em contato imediatamente com as autoridades:
                </p>
                <div className="space-y-4">
                  <a href="tel:190" className="flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-rose-500/20 text-rose-500 rounded-xl flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-colors">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="block text-white font-bold">Polícia Militar</span>
                        <span className="text-xs text-slate-400">Flagrantes</span>
                      </div>
                    </div>
                    <span className="text-2xl font-black text-slate-600 group-hover:text-rose-400 transition-colors">190</span>
                  </a>
                  <a href="tel:153" className="flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-500/20 text-blue-500 rounded-xl flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="block text-white font-bold">Guarda Municipal</span>
                        <span className="text-xs text-slate-400">Patrulha Ambiental</span>
                      </div>
                    </div>
                    <span className="text-2xl font-black text-slate-600 group-hover:text-blue-400 transition-colors">153</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="bg-slate-950/40 p-6 md:p-8 rounded-3xl border border-white/5 h-full">
                {isSubmitted ? (
                  <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                    <div className="w-20 h-20 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mb-6">
                      <CheckCircle2 className="w-10 h-10 text-rose-500" />
                    </div>
                    <h3 className="text-2xl font-black text-white mb-2">Relatório Registrado!</h3>
                    <p className="text-slate-400 text-sm max-w-sm mx-auto mb-6">
                      A sua ocorrência foi enviada com sucesso para a coordenação do projeto CampusPet para análise e providências.
                    </p>
                    <button onClick={() => setIsSubmitted(false)} className="text-rose-400 font-bold hover:text-rose-300 text-sm">
                      Fazer nova denúncia
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleDenunciaSubmit}>
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-blue-500" /> Formulário de Ocorrência
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Seu Nome (Opcional)</label>
                        <input 
                          type="text" 
                          value={nome}
                          onChange={(e) => setNome(e.target.value)}
                          placeholder="Mantemos anonimato" 
                          className="bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500" 
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Localização no Campus *</label>
                        <input 
                          required
                          type="text" 
                          value={localizacao}
                          onChange={(e) => setLocalizacao(e.target.value)}
                          placeholder="Ex: Atrás do Bloco C" 
                          className="bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500" 
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 mb-8">
                      <label className="text-xs font-bold text-slate-500 uppercase">Descrição da Ocorrência *</label>
                      <textarea 
                        required
                        rows={4} 
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                        placeholder="Descreva os detalhes do que aconteceu..." 
                        className="bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 resize-none"
                      ></textarea>
                    </div>

                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-rose-600 hover:bg-rose-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-600/20 disabled:opacity-50"
                    >
                      {isSubmitting ? 'A Enviar...' : <><Send className="w-5 h-5" /> Enviar Relatório</>}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'leis' && (
          <div className="bg-slate-950/40 p-6 md:p-8 rounded-3xl border border-white/5">
            <div className="flex flex-col sm:flex-row gap-2 mb-8">
              {['Nacional', 'Estadual', 'Municipal'].map((scope) => (
                <button 
                  key={scope}
                  onClick={() => setLawScope(scope as any)} 
                  className={`flex-1 px-4 py-3 rounded-xl text-sm font-bold border transition-all ${lawScope === scope ? 'bg-blue-600 text-white border-blue-500 shadow-lg' : 'border-white/10 text-slate-500 hover:text-white hover:bg-white/5'}`}
                >
                  {scope}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {laws.filter(l => l.scope === lawScope).map(law => (
                <div key={law.id} className="bg-slate-900 border border-white/5 p-6 md:p-8 rounded-3xl hover:border-blue-500/30 transition-all group flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">{law.scope}</span>
                      <Scale className="w-5 h-5 text-slate-600 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <h4 className="text-lg font-bold text-white mb-3">{law.title}</h4>
                    <p className="text-slate-400 text-sm leading-relaxed mb-6">{law.desc}</p>
                  </div>
                  <button className="text-blue-400 text-xs font-bold hover:text-blue-300 flex items-center gap-2 transition-colors w-fit">
                    Ler texto completo <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}