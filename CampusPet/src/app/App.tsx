import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { AdoptionSection } from './components/AdoptionSection';
import { TransparencySection } from './components/TransparencySection';
import { DonationsSection } from './components/DonationsSection';
import { LegalSection } from './components/LegalSection';
import { Footer } from './components/Footer';
import { Reveal } from './components/Reveal';
import { MobileNav } from './components/MobileNav';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Header />
      <main>
        {/* A HeroSection não leva o Reveal para já estar visível quando o site carrega */}
        <HeroSection />
        
        {/* As restantes seções deslizam ao rolar a tela */}
        <Reveal>
          <AboutSection />
        </Reveal>
        
        <Reveal>
          <AdoptionSection />
        </Reveal>
        
        <Reveal>
          <TransparencySection />
        </Reveal>
        
        <Reveal>
          <DonationsSection />
        </Reveal>
        
        <Reveal>
          <LegalSection />
        </Reveal>
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
}