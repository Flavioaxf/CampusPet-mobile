import { useState } from "react";
import { useNavigate } from "react-router";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Por favor, preencha todos os campos");
      return;
    }
    navigate("/");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen max-w-[390px] mx-auto px-6 bg-white dark:bg-slate-950">
      {/* Logo */}
      <div className="mb-12">
        <div className="w-24 h-24 rounded-full bg-blue-600/20 border-2 border-blue-600 flex items-center justify-center mb-4">
          <span className="text-4xl">🐾</span>
        </div>
        <h1 className="text-center text-2xl font-bold text-slate-900 dark:text-white">CampusPet</h1>
        <p className="text-center text-slate-600 dark:text-slate-400 mt-2">UERN Voluntário</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm text-slate-700 dark:text-slate-300 mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            placeholder="seu.email@uern.br"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm text-slate-700 dark:text-slate-300 mb-2">
            Senha
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            className="w-full h-12 px-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            placeholder="••••••••"
          />
          {error && (
            <p className="mt-2 text-sm text-rose-500 dark:text-rose-400">{error}</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors mt-6"
        >
          Entrar
        </button>

        <button
          type="button"
          className="w-full text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors mt-4"
        >
          Esqueci minha senha
        </button>
      </form>
    </div>
  );
}
