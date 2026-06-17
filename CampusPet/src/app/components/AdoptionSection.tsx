import { Filter, Heart, X, Sparkles, LayoutGrid, Dog, Cat, Loader2, ChevronDown, MapPin, CheckCircle2, Info, Calendar, Scissors } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
// 👇 AQUI: Adicionámos 'query' e 'where' para podermos filtrar a base de dados
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';

interface Animal {
  id: string | number;
  name: string;
  image: string;
  gallery: string[];
  species: 'Gato' | 'Cachorro';
  sex: 'Macho' | 'Fêmea';
  coat: 'Curta' | 'Longa' | 'Sem Pelo';
  ageGroup: 'Filhote' | 'Jovem' | 'Adulto' | 'Idoso';
  status: 'Para Adoção' | 'Adotado';
  description: string;
  vacinado?: boolean;
  castrado?: boolean;
  vermifugado?: boolean;
  microchipado?: boolean;
}

const mockAnimals: Animal[] = [
  {
    id: 1, name: 'Mel',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=1080',
    gallery: [
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=1080',
      'https://images.unsplash.com/photo-1495360010541-f48722b35f7d?auto=format&fit=crop&q=80&w=1080',
    ],
    species: 'Gato', sex: 'Fêmea', coat: 'Curta', ageGroup: 'Jovem', status: 'Para Adoção',
    description: 'Mel é uma gatinha extremamente dócil e carinhosa. Ela adora dormir no colo e é muito sociável com crianças e outros animais.',
    vacinado: true, castrado: true, vermifugado: true, microchipado: false
  },
  {
    id: 2, name: 'Thor',
    image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=1080',
    gallery: [
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=1080',
    ],
    species: 'Cachorro', sex: 'Macho', coat: 'Curta', ageGroup: 'Adulto', status: 'Para Adoção',
    description: 'Thor é um cão leal, brincalhão e com muita energia. Ele se dá bem com crianças maiores e adora atividades ao ar livre.',
    vacinado: true, castrado: true, vermifugado: true, microchipado: true
  }
];

function AdoptionForm({ animal, onBack }: { animal: Animal; onBack: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'formularios_adocao'), {
        animalId: animal.id,
        animalName: animal.name,
        nomeCandidato: form.name,
        email: form.email,
        telefone: form.phone,
        mensagem: form.message,
        dataRequisicao: new Date().toISOString(),
        status: 'Pendente'
      });
      setSubmitted(true);
    } catch (error) {
      console.error("Erro ao enviar formulário", error);
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 px-8 py-16 text-center bg-slate-900">
        <div className="w-20 h-20 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>
        <div>
          <h3 className="text-2xl font-black text-white mb-2">Solicitação Enviada!</h3>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs mx-auto">
            Recebemos seu interesse em adotar <strong className="text-white">{animal.name}</strong>. Nossa equipe vai analisar e entrar em contato em breve.
          </p>
        </div>
        <button onClick={onBack} className="mt-2 text-blue-400 hover:text-blue-300 text-sm font-bold transition-colors">
          ← Voltar ao perfil
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-slate-600">
      <div className="px-6 pt-6 pb-4 border-b border-white/5 shrink-0">
        <button onClick={onBack} className="text-slate-500 hover:text-white text-xs font-bold mb-4 flex items-center gap-1.5 transition-colors">
          ← Voltar
        </button>
        <h3 className="text-xl font-black text-white">Formulário de Adoção</h3>
        <p className="text-slate-400 text-sm mt-1">Preencha os dados abaixo. Nossa equipe vai analisar e entrar em contato com você.</p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 flex-1 pr-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Seu nome completo *</label>
          <input required type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="bg-slate-800/80 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3.5 text-white text-sm outline-none transition-colors" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">E-mail *</label>
          <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="bg-slate-800/80 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3.5 text-white text-sm outline-none transition-colors" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">WhatsApp / Telefone *</label>
          <input required type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="bg-slate-800/80 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3.5 text-white text-sm outline-none transition-colors" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Conte um pouco sobre você</label>
          <textarea rows={3} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} className="bg-slate-800/80 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3.5 text-white text-sm outline-none resize-none transition-colors" />
        </div>
        <button disabled={isSubmitting} type="submit" className="mt-2 w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all shadow-lg flex items-center justify-center gap-2">
          {isSubmitting ? 'A Enviar...' : <><Heart className="w-4 h-4" /> Enviar Solicitação</>}
        </button>
      </form>
    </div>
  );
}

function AnimalModal({ animal, onClose }: { animal: Animal; onClose: () => void }) {
  const safeGallery = animal.gallery || [];
  const [activePhoto, setActivePhoto] = useState(safeGallery[0] || animal.image || '');
  const [showForm, setShowForm] = useState(false);

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    const scrollY = window.scrollY;
    document.body.setAttribute('data-scroll-y', String(scrollY));
    document.body.style.cssText = `position: fixed; top: -${scrollY}px; left: 0; right: 0; overflow: hidden;`;

    return () => {
      document.removeEventListener('keydown', handleKey);
      const savedY = Number(document.body.getAttribute('data-scroll-y') || '0');
      document.body.style.cssText = '';
      document.body.removeAttribute('data-scroll-y');
      window.scrollTo({ top: savedY, behavior: 'instant' });
    };
  }, [handleKey]);

  const getHealthTags = () => {
    const tags = [];
    if (animal.vacinado) tags.push('Vacinado');
    if (animal.castrado) tags.push('Castrado');
    if (animal.vermifugado) tags.push('Vermifugado');
    if (animal.microchipado) tags.push('Microchipado');
    return tags;
  };
  const dynamicHealthTags = getHealthTags();

  const attributes = [
    { label: 'Espécie', value: animal.species || 'N/A',  icon: animal.species === 'Gato' ? <Cat className="w-3.5 h-3.5"/> : <Dog className="w-3.5 h-3.5"/> },
    { label: 'Sexo',    value: animal.sex || 'N/A',       icon: <Info className="w-3.5 h-3.5"/> },
    { label: 'Fase',    value: animal.ageGroup || 'N/A',  icon: <Calendar className="w-3.5 h-3.5"/> },
    { label: 'Pelagem', value: animal.coat || 'N/A',      icon: <Scissors className="w-3.5 h-3.5"/> },
  ];

  const modalContent = (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 99999, backgroundColor: 'rgba(2, 6, 23, 0.88)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div onClick={e => e.stopPropagation()} style={{ zIndex: 99999 }} className="relative bg-slate-900 border-t border-white/10 overflow-hidden w-full h-[95dvh] rounded-t-[2rem] flex flex-col md:rounded-[2rem] md:border md:border-white/10 md:h-[80vh] md:max-h-[85vh] md:max-w-5xl md:flex-row md:mb-auto md:self-center">
        
        <button onClick={onClose} className="absolute top-4 right-4 z-30 w-10 h-10 bg-black/50 hover:bg-rose-600 border border-white/10 text-white rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-sm">
          <X className="w-5 h-5" />
        </button>

        <div className="w-full md:w-[45%] shrink-0 flex flex-col bg-slate-950/50">
          <div className="relative w-full h-52 md:flex-1 shrink-0 bg-slate-800">
            {activePhoto && (
              <img src={activePhoto} alt={animal.name || 'Animal'} className="w-full h-full object-cover transition-all duration-500" />
            )}
            {/* ETiqueta (Badge) mais evidente e sólida */}
            {animal.status && (
              <span className={`absolute top-4 left-4 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest shadow-lg ${animal.status === 'Para Adoção' ? 'bg-emerald-500 text-white' : 'bg-slate-600 text-white'}`}>
                {animal.status}
              </span>
            )}
          </div>

          {safeGallery.length > 1 && (
            <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-hide shrink-0 bg-slate-950/80">
              {safeGallery.map((src, i) => (
                <button key={i} onClick={() => setActivePhoto(src)} className={`shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all duration-200 ${activePhoto === src ? 'border-blue-500' : 'border-white/10 opacity-50'}`}>
                  <img src={src} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {dynamicHealthTags.length > 0 && (
            <div className="hidden md:block px-5 py-5 bg-slate-950/40 border-t border-white/5">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Saúde Verificada</p>
              <div className="flex flex-wrap gap-2">
                {dynamicHealthTags.map(tag => (
                  <span key={tag} className="flex items-center gap-1.5 bg-blue-600/10 border border-blue-500/20 text-blue-300 text-[10px] font-bold px-3 py-1.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col min-h-0 bg-slate-900 md:overflow-hidden border-l border-white/5">
          {showForm ? (
            <AdoptionForm animal={animal} onBack={() => setShowForm(false)} />
          ) : (
            <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
              <div className="p-5 md:p-8 flex flex-col gap-6 pb-8">
                
                <div className="pr-12">
                  <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.22em] mb-1">{animal.species || 'Desconhecido'} · {animal.sex || 'Desconhecido'}</p>
                  <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">{animal.name || 'Sem Nome'}</h2>
                </div>

                {dynamicHealthTags.length > 0 && (
                  <div className="md:hidden flex flex-wrap gap-2">
                    {dynamicHealthTags.map(tag => (
                      <span key={tag} className="flex items-center gap-1.5 bg-blue-600/10 border border-blue-500/20 text-blue-300 text-[10px] font-bold px-3 py-1.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  {attributes.map(b => (
                    <div key={b.label} className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col">
                      <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1.5">{b.label}</p>
                      <p className="text-white text-sm font-bold flex items-center gap-2 mt-auto">{b.icon}<span>{b.value}</span></p>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-800/50 border border-white/5 rounded-2xl p-5">
                  <h3 className="text-xs font-black text-white uppercase tracking-wider mb-3 flex items-center gap-2"><Heart className="w-3.5 h-3.5 text-rose-400" /> Sobre {animal.name || 'o animal'}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{animal.description || 'Nenhuma descrição disponível.'}</p>
                </div>

                <div className="flex items-center gap-3 text-slate-400 text-xs border border-white/5 rounded-2xl px-5 py-4 bg-white/3">
                  <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Disponível no <strong className="text-white">Campus UERN – Natal/RN</strong></span>
                </div>

                <button onClick={() => setShowForm(true)} className="w-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white py-4 mt-2 rounded-2xl font-black text-sm transition-all shadow-lg flex items-center justify-center gap-2">
                  <Heart className="w-4 h-4" /> Quero Adotar {animal.name || ''}
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export function AdoptionSection() {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpecies, setSelectedSpecies] = useState('Todos');
  const [selectedSex, setSelectedSex]         = useState('Todos');
  const [selectedCoat, setSelectedCoat]       = useState('Todos');
  const [selectedAge, setSelectedAge]         = useState('Todos');
  const [selectedAnimal, setSelectedAnimal]   = useState<Animal | null>(null);

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        // 👇 AQUI: A MÁGICA ACONTECE! Estamos a pedir todos os animais EXCETO os adotados
        const qAnimais = query(collection(db, 'animais'), where('status', '!=', 'Adotado'));
        const snap = await getDocs(qAnimais);
        
        setAnimals(snap.empty ? mockAnimals : snap.docs.map(d => ({ id: d.id, ...d.data() }) as Animal));
      } catch {
        setAnimals(mockAnimals);
      } finally {
        setLoading(false);
      }
    };
    fetchAnimals();
  }, []);

  const filtered = animals.filter(a =>
    (selectedSpecies === 'Todos' || a.species === selectedSpecies) &&
    (selectedSex     === 'Todos' || a.sex     === selectedSex)    &&
    (selectedCoat    === 'Todos' || a.coat    === selectedCoat)   &&
    (selectedAge     === 'Todos' || a.ageGroup === selectedAge)
  );

  const clearFilters = () => {
    setSelectedSpecies('Todos'); setSelectedSex('Todos');
    setSelectedCoat('Todos');   setSelectedAge('Todos');
  };
  const hasFilters = selectedSpecies !== 'Todos' || selectedSex !== 'Todos' || selectedCoat !== 'Todos' || selectedAge !== 'Todos';

  return (
    <section id="adocao" className="py-20 bg-slate-950 min-h-screen relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full text-blue-300 font-semibold mb-4 text-sm">
            <Sparkles className="w-4 h-4" /> Vitrine de Adoção
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Adote um Amigo</h2>
          <p className="text-slate-400 text-sm md:text-lg max-w-2xl mx-auto px-4">
            Conheça os animais avaliados pela nossa equipe veterinária que estão prontos para encontrar um novo lar.
          </p>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-xl border border-white/10 p-5 md:p-8 rounded-[2rem] shadow-2xl mb-12 max-w-4xl mx-auto relative z-10">
          <div className="flex items-center justify-center gap-2 mb-6 text-slate-400 font-medium text-sm">
            <Filter className="w-4 h-4" /> Estou a procurar por:
          </div>

          <div className="bg-slate-950/80 p-1.5 rounded-2xl border border-white/5 flex mb-6 shadow-inner">
            {[ { id: 'Todos', Icon: LayoutGrid }, { id: 'Cachorro', Icon: Dog }, { id: 'Gato', Icon: Cat } ].map(({ id, Icon }) => (
              <button key={id} onClick={() => setSelectedSpecies(id)} className={`flex-1 py-3 px-2 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${selectedSpecies === id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>
                <Icon className="w-4 h-4" /> <span className="hidden sm:inline">{id}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { value: selectedSex,  set: setSelectedSex,  opts: [['Todos','Qualquer Sexo'],['Macho','Macho'],['Fêmea','Fêmea']] },
              { value: selectedCoat, set: setSelectedCoat, opts: [['Todos','Qualquer Pelo'],['Curta','Pelo Curto'],['Longa','Pelo Longo'],['Sem Pelo','Sem Pelo']] },
              { value: selectedAge,  set: setSelectedAge,  opts: [['Todos','Qualquer Idade'],['Filhote','Filhote'],['Jovem','Jovem'],['Adulto','Adulto'],['Idoso','Idoso']], wide: true },
            ].map((sel, i) => (
              <div key={i} className={`relative ${sel.wide ? 'col-span-2 md:col-span-1' : ''}`}>
                <select value={sel.value} onChange={e => sel.set(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-slate-300 text-sm font-medium appearance-none outline-none focus:border-blue-500 cursor-pointer">
                  {sel.opts.map(([v, l]) => <option key={v} value={v} className="bg-slate-900">{l}</option>)}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
            ))}
          </div>

          {hasFilters && (
            <div className="flex justify-center mt-5">
              <button onClick={clearFilters} className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1.5 bg-rose-400/10 px-4 py-2 rounded-full border border-rose-500/20">
                <X className="w-3.5 h-3.5" /> Limpar Filtros
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <p className="text-slate-400 font-medium">A procurar animais...</p>
          </div>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-8 -mx-4 px-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:overflow-visible md:snap-none md:mx-0 md:px-0 scrollbar-hide">
            {filtered.map(animal => (
              <div key={animal.id} onClick={() => setSelectedAnimal(animal)} className="w-[calc(100vw-2rem)] md:w-auto shrink-0 snap-center bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-xl hover:border-blue-500/30 transition-all flex flex-col h-[420px] group cursor-pointer">
                <div className="relative h-56 shrink-0 overflow-hidden bg-slate-800">
                  {animal.image && <img src={animal.image} alt={animal.name || 'Animal'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                  {animal.sex && <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white border border-white/10">{animal.sex}</div>}
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <h3 className="text-xl font-bold text-white">{animal.name || 'Sem nome'}</h3>
                      {animal.ageGroup && <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md">{animal.ageGroup}</span>}
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed mt-2">{animal.description || 'Nenhuma descrição disponível.'}</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); setSelectedAnimal(animal); }} className="w-full bg-white/5 border border-white/10 hover:bg-blue-600 hover:border-blue-500 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 mt-4 shrink-0">
                    <Heart className="w-4 h-4" /> Conhecer {animal.name || ''}
                  </button>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="w-full text-center py-16 bg-slate-900/50 border border-white/5 rounded-3xl">
                <p className="text-slate-400 text-lg">Nenhum animal encontrado.</p>
                <button onClick={clearFilters} className="mt-4 text-blue-400 font-bold hover:text-blue-300">Limpar filtros</button>
              </div>
            )}
          </div>
        )}
      </div>

      {selectedAnimal && <AnimalModal animal={selectedAnimal} onClose={() => setSelectedAnimal(null)} />}
    </section>
  );
}