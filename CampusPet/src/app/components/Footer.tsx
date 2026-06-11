import { Facebook, Instagram, Twitter, Mail, MapPin, Phone } from 'lucide-react';

export function Footer() {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-slate-950 text-white py-16 border-t border-white/10 relative overflow-hidden">
      {/* Detalhe de luz suave no fundo do rodapé para dar profundidade */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          
          {/* Coluna da Marca (Logo + Nome Estilizado) */}
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-4 mb-6 group cursor-pointer" onClick={() => scrollToSection('hero')}>
              <div className="relative w-14 h-14 flex items-center justify-center">
                {/* Aura Luminosa atrás da logo no rodapé */}
                <div className="absolute inset-0 bg-white/30 blur-xl rounded-full scale-75 opacity-50"></div>
                <img 
                  src="/logo.png" 
                  alt="Logo CampusPet" 
                  className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_5px_rgba(255,255,255,0.3)] transition-transform duration-300 group-hover:scale-110" 
                />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-white tracking-tighter leading-none">CampusPet</span>
                <span className="text-[10px] font-bold text-blue-400 tracking-[0.3em] uppercase mt-1">UERN Natal</span>
              </div>
            </div>
            <p className="text-slate-400 leading-relaxed text-sm max-w-xs">
              Projeto de Extensão de Proteção Animal da Universidade do Estado
              do Rio Grande do Norte, promovendo bem-estar e gestão ética dos
              animais no campus.
            </p>
          </div>

          {/* Coluna Institucional */}
          <div>
            <h3 className="text-lg font-bold mb-6 text-white border-l-4 border-blue-600 pl-3">Institucional</h3>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li>
                <button onClick={() => scrollToSection('about')} className="hover:text-blue-400 transition-colors">
                  Sobre o Projeto
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('adoption')} className="hover:text-blue-400 transition-colors">
                  Adoção Responsável
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('transparency')} className="hover:text-blue-400 transition-colors">
                  Transparência
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('donations')} className="hover:text-blue-400 transition-colors">
                  Como Ajudar
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('legal')} className="hover:text-blue-400 transition-colors">
                  Leis e Denúncias
                </button>
              </li>
            </ul>
          </div>

          {/* Coluna de Contato */}
          <div>
            <h3 className="text-lg font-bold mb-6 text-white border-l-4 border-blue-600 pl-3">Contato</h3>
            <div className="space-y-4 text-slate-400 text-sm mb-8">
              <div className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-blue-500/50 transition-colors">
                  <Mail className="w-4 h-4 text-blue-400" />
                </div>
                <a href="mailto:campuspet@uern.br" className="hover:text-white transition-colors">
                  campuspet@uern.br
                </a>
              </div>
              <div className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-blue-500/50 transition-colors">
                  <Phone className="w-4 h-4 text-blue-400" />
                </div>
                <span>(84) 3315-2145</span>
              </div>
              <div className="flex items-start gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-blue-500/50 transition-colors mt-0.5">
                  <MapPin className="w-4 h-4 text-blue-400" />
                </div>
                <span>Campus Central UERN<br />Natal - RN</span>
              </div>
            </div>

            {/* Redes Sociais Estilizadas */}
            <div className="flex gap-3">
              {[
                { Icon: Facebook, label: 'Facebook' },
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Twitter, label: 'Twitter' }
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  className="w-10 h-10 bg-white/5 border border-white/10 hover:bg-blue-600 hover:border-blue-500 rounded-xl flex items-center justify-center transition-all hover:-translate-y-1"
                  aria-label={label}
                >
                  <Icon className="w-4 h-4 text-white" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Barra de Copyright */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-xs">
            &copy; 2026 <span className="text-slate-300 font-bold">CampusPet - UERN</span>. Todos os direitos reservados.
          </p>
          
          {/* BOTÃO SECRETO PARA O MÓDULO ADMINISTRATIVO */}
          <a 
            href="http://localhost:5173/login" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 group cursor-pointer"
            title="Acesso Reservado à Equipe"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse group-hover:bg-blue-500 transition-colors"></span>
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest group-hover:text-blue-400 transition-colors">
              Projeto de Extensão Natal/RN
            </p>
          </a>
        </div>
      </div>
    </footer>
  );
}