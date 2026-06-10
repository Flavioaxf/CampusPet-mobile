import { useState } from "react";
import { useNavigate } from "react-router";
import { Camera, ArrowLeft, Check } from "lucide-react";

export function AnimalRegister() {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    species: "Cão",
    sex: "Macho",
    coat: "",
    age: "Adulto",
    status: "Em cuidado",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen max-w-[390px] mx-auto px-6 bg-white dark:bg-slate-950">
        <div className="w-20 h-20 rounded-full bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center mb-6">
          <Check size={40} className="text-amber-400" />
        </div>
        <h1 className="text-2xl text-slate-900 dark:text-white mb-2 text-center">Enviado para aprovação do Gestor</h1>
        <p className="text-slate-600 dark:text-slate-400 text-center mb-8">
          Você será notificado quando o cadastro for aprovado.
        </p>
        <button
          onClick={() => navigate("/")}
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          Voltar ao Início
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-white/10 px-4 py-4 flex items-center gap-3 z-10">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-slate-900 dark:text-white" />
        </button>
        <h1 className="text-xl text-slate-900 dark:text-white">Cadastrar Animal</h1>
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-6 pb-24">
        {/* Photo Upload */}
        <div className="mb-6">
          <button
            type="button"
            className="w-full h-48 bg-slate-50 dark:bg-white/5 border-2 border-dashed border-slate-300 dark:border-white/20 rounded-xl flex flex-col items-center justify-center gap-3 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <Camera size={40} className="text-slate-400" />
            <span className="text-sm text-slate-600 dark:text-slate-400">Adicionar foto</span>
          </button>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Nome</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              placeholder="Nome do animal"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Espécie</label>
            <div className="flex gap-2">
              {["Cão", "Gato", "Outro"].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFormData({ ...formData, species: option })}
                  className={`flex-1 h-12 rounded-lg transition-colors ${
                    formData.species === option
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Sexo</label>
            <div className="flex gap-2">
              {["Macho", "Fêmea"].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFormData({ ...formData, sex: option })}
                  className={`flex-1 h-12 rounded-lg transition-colors ${
                    formData.sex === option
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Pelagem</label>
            <input
              type="text"
              value={formData.coat}
              onChange={(e) => setFormData({ ...formData, coat: e.target.value })}
              className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              placeholder="Ex: Marrom com manchas brancas"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Idade Estimada</label>
            <select
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            >
              <option value="Filhote">Filhote</option>
              <option value="Jovem">Jovem</option>
              <option value="Adulto">Adulto</option>
              <option value="Idoso">Idoso</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-700 dark:text-slate-300 mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            >
              <option value="Em cuidado">Em cuidado</option>
              <option value="Para adoção">Para adoção</option>
              <option value="Em tratamento grave">Em tratamento grave</option>
            </select>
          </div>
        </div>
      </form>

      {/* Sticky Bottom Button */}
      <div className="fixed bottom-20 left-0 right-0 max-w-[390px] mx-auto px-4 pb-4 bg-gradient-to-t from-white dark:from-slate-950 via-white dark:via-slate-950 to-transparent pt-4">
        <button
          onClick={handleSubmit}
          className="w-full h-12 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-lg transition-colors font-medium"
        >
          Enviar para aprovação
        </button>
      </div>
    </div>
  );
}
