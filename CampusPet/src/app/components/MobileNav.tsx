import { Home, Heart, HandHeart, BarChart3, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';

export function MobileNav() {
  const [activeTab, setActiveTab] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['hero', 'adocao', 'transparency', 'donations'];
      const current = sections.find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 250 && rect.bottom >= 250;
        }
        return false;
      });
      if (current) setActiveTab(current);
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
    <>
      <button 
        onClick={() => scrollToSection('legal')}
        className="md:hidden fixed bottom-20 right-4 z-40 bg-rose-600 text-white p-4 rounded-full shadow-[0_0_20px_rgba(225,29,72,0.5)] flex items-center justify-center transition-transform active:scale-95"
        aria-label="Denunciar Emergência"
      >
        <AlertTriangle className="w-6 h-6" />
      </button>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-2xl border-t border-white/10 z-40 pb-safe">
        <div className="flex justify-around items-center h-16 px-1">
          {[
            { id: 'hero', icon: Home, label: 'Início' },
            { id: 'adocao', icon: Heart, label: 'Adoção' },
            // Trocados aqui conforme solicitado:
            { id: 'transparency', icon: BarChart3, label: 'Dados' },
            { id: 'donations', icon: HandHeart, label: 'Doar' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
                activeTab === item.id ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'fill-blue-400/20 text-blue-400' : ''}`} />
              <span className="text-[10px] font-bold tracking-wide">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}