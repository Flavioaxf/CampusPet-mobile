import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, PlusCircle, AlertCircle, CheckCircle2, 
  Loader2, PawPrint, Camera, Send 
} from "lucide-react";
import { collection, addDoc } from "firebase/firestore";
import { db, auth } from "../../lib/firebase";

export function AnimalRegister() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Estado do formulário
  const [formData, setFormData] = useState({
    name: "",
    species: "Cachorro",
    sex: "Macho",
    ageGroup: "Jovem",
    coat: "Curta",
    status: "Em cuidado",
    location: "",
    description: "",
    image: "", // URL da imagem (opcional por enquanto)
    castrado: false,
    vacinado: false,
    vermifugado: false,
    microchipado: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const user = auth.currentUser;
      const userName = user?.displayName || user?.email || "Voluntário em Campo";

      // Envia para a coleção de aprovações em vez da coleção final
      await addDoc(collection(db, "aprovacoes"), {
        type: "CADASTRAR_ANIMAL",
        requestedBy: userName,
        requestedAt: new Date().toISOString(),
        status: "Pendente",
        newData: {
          ...formData,
          // Garante que o animal nasce com arrays vazios para as subcoleções futuras
          gallery: formData.image ? [formData.image] : [],
        }
      });

      setIsSuccess(true);
      // Aguarda 3 segundos para o voluntário ler a mensagem de sucesso e volta para a lista
      setTimeout(() => {
        navigate("/animals");
      }, 3000);

    } catch (error) {
      console.error("Erro ao solicitar cadastro:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-black text-white mb-3">Solicitação Enviada!</h2>
        <p className="text-slate-400 text-sm max-w-xs mx-auto leading-relaxed">
          O cadastro de <strong className="text-white">{formData.name}</strong> foi enviado para a coordenação. Assim que aprovado, ele aparecerá na listagem oficial.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 pb-24 relative overflow-x-hidden">
      
      {/* Efeitos de Luz */}
      <div className="absolute top-[10dvh] left-[-20vw] w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* HEADER FIXED */}
      <header className="px-6 py-6 sticky top-0 bg-[#020617]/70 backdrop-blur-2xl z-40 border-b border-white/[0.03] flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            Novo Animal
          </h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Formulário de Cadastro</p>
        </div>
      </header>

      <div className="p-5 max-w-md mx-auto relative z-10 space-y-6">
        
        {/* AVISO DE GOVERNANÇA */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-300 leading-relaxed font-medium">
            Este cadastro passará por uma <strong className="text-blue-400">revisão do Gestor</strong> antes de ser publicado no sistema oficial e no Portal da Transparência.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* FOTO (Simples URL por enquanto) */}
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center border-dashed gap-3">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-500">
              <Camera className="w-6 h-6" />
            </div>
            <div className="w-full">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-left block mb-1.5">URL da Fotografia (Opcional)</label>
              <input 
                name="image" value={formData.image} onChange={handleChange}
                type="url" placeholder="https://..." 
                className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors"
              />
            </div>
          </div>

          {/* DADOS BÁSICOS */}
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2 mb-2">
              <PawPrint className="w-4 h-4 text-blue-500" /> Dados Básicos
            </h3>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nome ou Apelido *</label>
              <input required name="name" value={formData.name} onChange={handleChange} type="text" placeholder="Ex: Thor, Mel..." 
                className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Espécie *</label>
                <select name="species" value={formData.species} onChange={handleChange} className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                  <option value="Cachorro">Cachorro</option>
                  <option value="Gato">Gato</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sexo *</label>
                <select name="sex" value={formData.sex} onChange={handleChange} className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                  <option value="Macho">Macho</option>
                  <option value="Fêmea">Fêmea</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Fase da Vida *</label>
                <select name="ageGroup" value={formData.ageGroup} onChange={handleChange} className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                  <option value="Filhote">Filhote</option>
                  <option value="Jovem">Jovem</option>
                  <option value="Adulto">Adulto</option>
                  <option value="Idoso">Idoso</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pelagem *</label>
                <select name="coat" value={formData.coat} onChange={handleChange} className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                  <option value="Curta">Curta</option>
                  <option value="Longa">Longa</option>
                  <option value="Sem Pelo">Sem Pelo</option>
                </select>
              </div>
            </div>
          </div>

          {/* STATUS E LOCALIZAÇÃO */}
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Status no Sistema *</label>
              <select name="status" value={formData.status} onChange={handleChange} className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors">
                <option value="Em cuidado">Em Cuidado no Campus</option>
                <option value="Em tratamento grave">Em Tratamento Grave</option>
                <option value="Para Adoção">Apto para Adoção</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Localização Habitual</label>
              <input name="location" value={formData.location} onChange={handleChange} type="text" placeholder="Ex: Atrás do Bloco C..." 
                className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Características / Observações</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="Descreva o temperamento, marcas visíveis..." 
                className="w-full bg-slate-950/50 border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors resize-none" />
            </div>
          </div>

          {/* CHECKLIST DE SAÚDE INICIAL */}
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-5">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4">Saúde Previa (Se souber)</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { name: "castrado", label: "Castrado" },
                { name: "vacinado", label: "Vacinado" },
                { name: "vermifugado", label: "Vermifugado" },
                { name: "microchipado", label: "Microchip" }
              ].map((item) => (
                <label key={item.name} className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center">
                    <input 
                      type="checkbox" name={item.name} checked={(formData as any)[item.name]} onChange={handleChange}
                      className="appearance-none w-5 h-5 border-2 border-slate-600 rounded bg-slate-950/50 checked:bg-blue-500 checked:border-blue-500 transition-colors cursor-pointer"
                    />
                    {(formData as any)[item.name] && <CheckCircle2 className="absolute w-3.5 h-3.5 text-white pointer-events-none" />}
                  </div>
                  <span className="text-sm text-slate-300 font-medium group-hover:text-white transition-colors">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <button 
            type="submit" disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            Enviar para Aprovação
          </button>
        </form>
      </div>
    </div>
  );
}