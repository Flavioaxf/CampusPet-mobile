import { createBrowserRouter } from "react-router-dom"; // <-- Correção aqui
import { Root } from "./components/Root";
import { Login } from "./components/Login";
import { Home } from "./components/Home";
import { AnimalList } from "./components/AnimalList";
import { AnimalRegister } from "./components/AnimalRegister";
import { AnimalProfile } from "./components/AnimalProfile";
import { Inspection } from "./components/Inspection";
import { ReportOccurrence } from "./components/ReportOccurrence";
import { Notifications } from "./components/Notifications";
import { Profile } from "./components/Profile";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "animals", Component: AnimalList },
      { path: "animals/register", Component: AnimalRegister },
      { path: "animals/:id", Component: AnimalProfile },
      { path: "inspection", Component: Inspection },
      { path: "report", Component: ReportOccurrence },
      { path: "notifications", Component: Notifications },
      { path: "perfil", Component: Profile },
    ],
  },
  {
    path: "/login",
    Component: Login,
  },
]);