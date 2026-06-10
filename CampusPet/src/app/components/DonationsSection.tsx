import { QrCode, MapPin, Package, AlertCircle, Heart, HandHeart } from 'lucide-react';

export function DonationsSection() {
  return (
    <section id="donations" className="py-24 bg-slate-950 border-t border-white/10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Cabeçalho da Secção */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 px-4 py-1.5 rounded-full text-blue-400 font-semibold mb-4 text-sm">
            <HandHeart className="w-4 h-4" /> 
            Apoie a Causa
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Como Contribuir</h2>
          <div className="w-24 h-1 bg-blue-600 mx-auto mb-6"></div>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            Sua doação ajuda a garantir alimentação, saúde e dignidade para os animais comunitários do campus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Coluna 1: Doação Digital (QR Code) */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 p-8 rounded-3xl relative overflow-hidden group hover:border-blue-600/50 transition-all shadow-lg">
            <div className="absolute -top-4 -right-4 p-4 opacity-5 group-hover:opacity-10 transition-opacity rotate-12">
              <QrCode className="w-32 h-32 text-white"/>
            </div>
            <QrCode className="w-12 h-12 text-blue-500 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-4">Doação via PIX</h3>
            <p className="text-slate-400 mb-6">Contribua com qualquer valor para o fundo veterinário e emergências.</p>
            
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-blue-900/30 text-center mb-6">
              <span className="block text-xs text-slate-500 uppercase font-bold tracking-widest mb-1">Chave CNPJ</span>
              <strong className="text-white text-lg font-mono">08.334.383/0001-35</strong>
            </div>
            
            <button className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20">
              Copiar Chave PIX
            </button>
          </div>

          {/* Coluna 2: Onde Doar (Pontos de Coleta - Centralizado) */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 p-8 rounded-3xl hover:border-blue-600/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <MapPin className="w-12 h-12 text-blue-500 mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">Pontos de Coleta</h3>
              <p className="text-slate-400 mb-6">Você pode entregar doações físicas e em espécie diretamente nos locais abaixo:</p>
              
              <ul className="space-y-4">
                <li className="flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0"></div>
                  <p className="text-sm text-slate-200"><span className="text-blue-400 font-bold">Guarita Principal:</span> Disponível para entrega 24h.</p>
                </li>
                <li className="flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0"></div>
                  <p className="text-sm text-slate-200"><span className="text-blue-400 font-bold">Secretaria (Bloco A):</span> Recebimento de valores em espécie das 08h às 17h.</p>
                </li>
              </ul>
            </div>
            
            <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 italic">
              <Heart className="w-3 h-3 text-rose-500" />
              <span>Obrigado por ajudar nossos amigos!</span>
            </div>
          </div>

          {/* Coluna 3: O que Doar (Itens de Necessidade) */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 p-8 rounded-3xl hover:border-blue-600/50 transition-all shadow-lg">
            <Package className="w-12 h-12 text-blue-500 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-4">O que Doar?</h3>
            <p className="text-slate-400 mb-6">Estamos sempre precisando dos seguintes itens para o cuidado diário:</p>
            
            <div className="grid grid-cols-2 gap-3 mb-6">
              {['Ração Seca', 'Saches/Lata', 'Vermífugos', 'Antipulgas', 'Coleiras', 'Caminhas'].map((item) => (
                <div key={item} className="flex items-center gap-2 bg-slate-950/50 px-3 py-2 rounded-lg border border-white/5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span className="text-xs text-slate-300 font-medium">{item}</span>
                </div>
              ))}
            </div>

            <div className="bg-blue-600/10 border border-blue-500/20 p-4 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-300 leading-relaxed">
                Para medicamentos, pedimos que verifique se estão dentro do prazo de validade e com a embalagem preservada.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}