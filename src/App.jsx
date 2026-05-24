import { Outlet } from "react-router-dom";
import NeocitiesWatermark from "./components/NeocitiesWatermark.jsx";

export default function App() {
  return (
    <>
      <Outlet />
      <NeocitiesWatermark />
    </>
  );
}
