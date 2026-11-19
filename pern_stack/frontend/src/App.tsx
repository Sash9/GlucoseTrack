

import './App.css'
import NavBar from "./components/NavBar";
import HomePage from "./pages/HomePage";
import DietPage from "./pages/DietPage";
import { Routes, Route} from "react-router-dom";

function App() {
  return (
    <div className="min-h-screen bg-glu-page font-sans text-glu-ink antialiased">
      <NavBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/diet" element={<DietPage />} />
      </Routes>
    </div>
  );
}

export default App;
