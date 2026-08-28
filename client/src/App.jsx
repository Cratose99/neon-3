import { Navigate, Route, Routes } from "react-router-dom";
import Battle from "./pages/Battle.jsx";
import Defeat from "./pages/Defeat.jsx";
import Home from "./pages/Home.jsx";
import Reward from "./pages/Reward.jsx";
import Rules from "./pages/Rules.jsx";
import Story from "./pages/Story.jsx";
import Victory from "./pages/Victory.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/story" element={<Story />} />
      <Route path="/battle" element={<Battle />} />
      <Route path="/reward" element={<Reward />} />
      <Route path="/rules" element={<Rules />} />
      <Route path="/victory" element={<Victory />} />
      <Route path="/defeat" element={<Defeat />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
