import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login"; // <-- IMPORTA A TELA DE LOGIN
import { Dashboard } from "./pages/Dashboard";
import { FieldMap } from "./pages/FieldMap";
import { Volunteers } from "./pages/Volunteers";
import { Approvals } from "./pages/Approvals";
import { Reports } from "./pages/Reports";
import { AnimalList } from "./pages/AnimalList";
import { Donations } from "./pages/Donations";
import { Expenses } from "./pages/Expenses";

export function AppRoutes() {
  return (
    <Routes>
      {/* Rota isolada de Login (Sem o Layout do Menu) */}
      <Route path="/login" element={<Login />} />

      {/* Rota "Coringa" (/*) que agrupa as telas internas dentro do Layout */}
      <Route path="/*" element={
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/animais" element={<AnimalList />} />
            <Route path="/adocao" element={<AnimalList />} />
            <Route path="/mapa" element={<FieldMap />} />
            <Route path="/doacoes" element={<Donations />} />
            <Route path="/despesas" element={<Expenses />} />
            <Route path="/voluntarios" element={<Volunteers />} />
            <Route path="/aprovacoes" element={<Approvals />} />
            <Route path="/relatorios" element={<Reports />} />
          </Routes>
        </Layout>
      } />
    </Routes>
  );
}