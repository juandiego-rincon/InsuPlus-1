import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Importación de las páginas que hemos creado
import Home from './pages/Home';
import Roles from './pages/Roles';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AboutInsuPlus from './pages/AboutInsuPlus';
import Support from './pages/Support';
import Admin from './pages/Admin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/roles" element={<Roles />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Rutas Protegidas (Simuladas por ahora) */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/about" element={<AboutInsuPlus />} />
        <Route path="/support" element={<Support />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/login" element={<Login forceRole="admin" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
