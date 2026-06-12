import { Outlet } from "react-router-dom";
import Nav from "./components/Nav.jsx";
import NeocitiesWatermark from "./components/NeocitiesWatermark.jsx";

export default function App() {
  return (
    <>
      <Nav />
      <Outlet />
      <NeocitiesWatermark />
    </>
  );
}
