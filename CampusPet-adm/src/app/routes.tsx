import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { AnimalList } from "./pages/AnimalList";
import { MedicalRecord } from "./pages/MedicalRecord";
import { Approvals } from "./pages/Approvals";
import { Donations } from "./pages/Donations";
import { Expenses } from "./pages/Expenses";
import { Volunteers } from "./pages/Volunteers";
import { FieldMap } from "./pages/FieldMap";
import { Reports } from "./pages/Reports";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "animais", Component: AnimalList },
      { path: "animais/:id", Component: MedicalRecord },
      { path: "aprovacoes", Component: Approvals },
      { path: "doacoes", Component: Donations },
      { path: "despesas", Component: Expenses },
      { path: "voluntarios", Component: Volunteers },
      { path: "mapa", Component: FieldMap },
      { path: "relatorios", Component: Reports }, 
      { path: "alimentacao", Component: () => <div className="text-white p-8">Página de Pontos de Alimentação (Em breve)</div> },
      { path: "ocorrencias", Component: () => <div className="text-white p-8">Página de Histórico de Ocorrências (Em breve)</div> },
    ],
  },
]);
