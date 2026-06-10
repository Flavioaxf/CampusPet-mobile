import { Heart } from 'lucide-react';
import { useState, useEffect } from 'react';

export function Header() {
  const [isVisible, setIsVisible] = useState(true);
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    let timeoutId: number;
    const handleScroll = () => {
      setIsAtTop(window.scrollY < 20);
      setIsVisible(false);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        setIsVisible(true);
      }, 250);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 transform 
        ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}
        ${isAtTop ? 'bg-transparent h-28' : 'bg-slate-950/90 backdrop-blur-xl h-24 border-b border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.15)]'}
      `}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-full">
        {/* Adicionado gap-6 e itens blindados contra esmagamento */}
        <div className="flex items-center justify-between h-full gap-6">
          
          {/* shrink-0 impede que a logo seja esmagada */}
          <div className="flex items-center gap-4 group cursor-pointer shrink-0" onClick={() => scrollToSection('hero')}>
            <div className="relative w-16 h-16 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <div className="absolute inset-0 bg-white/40 blur-2xl rounded-full scale-75 opacity-60 group-hover:opacity-100 transition-opacity"></div>
              <img 
                src="/logo.png" 
                alt="Logo CampusPet" 
                className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" 
              />
            </div>
            
            <div className="flex flex-col">
              <span className="text-2xl font-black text-white tracking-tighter">CampusPet</span>
              <span className="text-[10px] font-bold text-blue-400 tracking-[0.3em] uppercase">UERN Natal</span>
            </div>
          </div>

          {/* flex-1 e justify-center centralizam os links no espaço restante */}
          <nav className="hidden lg:flex items-center justify-center flex-1 gap-8">
            {[
              { id: 'hero', label: 'Início' },
              { id: 'adocao', label: 'Adoção' },
              { id: 'transparency', label: 'Transparência' },
              { id: 'donations', label: 'Doações' },
              { id: 'legal', label: 'Leis e Denúncias' }
            ].map((item) => (
              <button 
                key={item.id}
                onClick={() => scrollToSection(item.id)} 
                className="text-base font-bold text-slate-300 hover:text-white transition-all relative group whitespace-nowrap"
              >
                {item.label}
                <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full"></span>
              </button>
            ))}
          </nav>

          {/* shrink-0 impede que os botões amassem */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              onClick={() => scrollToSection('adocao')}
              className="bg-amber-400 hover:bg-amber-300 text-slate-900 px-6 py-3.5 rounded-2xl font-black text-sm transition-all shadow-[0_0_15px_rgba(251,191,36,0.3)] active:scale-95 flex items-center gap-2 group"
            >
              <Heart className="w-4 h-4 transition-transform duration-300 group-hover:scale-125 group-hover:text-rose-600 group-hover:fill-rose-600" />
              Quero Adotar
            </button>
            <button
              onClick={() => scrollToSection('donations')}
              className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3.5 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-blue-600/30 active:scale-95 flex items-center gap-2 group"
            >
              <Heart className="w-4 h-4 transition-transform duration-300 group-hover:scale-125 group-hover:text-rose-400 group-hover:fill-rose-400" />
              Ajudar Agora
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}