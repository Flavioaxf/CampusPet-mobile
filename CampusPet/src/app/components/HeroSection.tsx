import { useEffect, useRef } from 'react';
import { Heart, Search, ChevronDown } from 'lucide-react';

export function HeroSection() {
  const parallaxRef = useRef<HTMLDivElement>(null);

  // Efeito Parallax Otimizado: Manipulação direta do DOM
  useEffect(() => {
    let animationFrameId: number;

    const handleScroll = () => {
      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translateY(${window.scrollY * 0.4}px)`;
      }
    };

    const onScroll = () => {
      animationFrameId = requestAnimationFrame(handleScroll);
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-32 overflow-hidden bg-slate-950">
      
      {/* Background Image com o Motor de Parallax */}
      <div 
        ref={parallaxRef}
        className="absolute inset-[-15%] z-0 will-change-transform" 
      >
        <img
          src="https://images.unsplash.com/photo-1450778869180-41d0601e046e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920"
          alt="Cão e gato juntos"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#1e3a8a]/70 backdrop-blur-[2px]"></div>
      </div>

      {/* Conteúdo Principal (Texto e Botões) - Agora com flex-1 para se acomodar melhor */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-150 fill-mode-both flex-1 flex flex-col justify-center">
        
        <div>
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-5 py-1.5 rounded-full text-blue-100 font-semibold mb-8 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Ação de Extensão UERN
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white mb-6 leading-tight tracking-tighter drop-shadow-2xl">
            Proteção Animal <br className="hidden md:block"/> no Campus
          </h1>
          
          <p className="text-xl md:text-2xl text-blue-50/90 mb-12 max-w-3xl mx-auto font-medium leading-relaxed drop-shadow-lg">
            Cuidando dos animais que fazem parte da nossa comunidade universitária com amor, transparência e responsabilidade.
          </p>
        </div>

        {/* Botões CTA com Interação Tátil e Destaque */}
        <div className="flex flex-col sm:flex-row gap-5 justify-center items-center w-full max-w-2xl mx-auto">
          <button
            onClick={() => scrollToSection('adocao')}
            className="bg-amber-400 hover:bg-amber-300 text-slate-900 px-8 py-4 rounded-2xl text-lg font-black transition-all duration-300 hover:scale-105 shadow-[0_0_40px_rgba(251,191,36,0.5)] ring-4 ring-amber-400/30 hover:ring-amber-400/60 w-full sm:w-auto flex items-center justify-center gap-3 group"
          >
            <Heart className="w-6 h-6 transition-transform duration-300 group-hover:scale-125 group-hover:text-rose-600 group-hover:fill-rose-600" />
            Quero Adotar
          </button>
          
          <button
            onClick={() => scrollToSection('transparency')}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-2xl text-lg font-bold transition-all duration-300 hover:scale-105 shadow-lg w-full sm:w-auto flex items-center justify-center gap-3 group"
          >
            <Search className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
            Portal da Transparência
          </button>
        </div>
      </div>

      <div 
        onClick={() => scrollToSection('about')}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-2 cursor-pointer opacity-60 hover:opacity-100 transition-opacity"
      >
        <div className="w-[30px] h-[46px] rounded-full border-2 border-white flex justify-center p-1.5">
          <div className="w-1.5 h-3 bg-white rounded-full animate-bounce"></div>
        </div>
        <ChevronDown className="w-4 h-4 text-white animate-pulse" />
      </div>

      {/* Gradiente na base */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-950 to-transparent z-0 pointer-events-none"></div>
    </section>
  );
}