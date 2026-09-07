import { Link } from 'react-router-dom';
import logoInsuPlus from '../assets/logo.png';
import heroAgro from '../assets/hero-agro.png'; 
import iconEmprendedor from '../assets/emprendedor.png';
import iconProductor from '../assets/productor.png';
import iconEmpresa from '../assets/empresa.png';
import iconVerification from '../assets/verificacion.png';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-r from-[#38bdf8] to-[#1d4ed8] font-sans">
      
      {/* HEADER */}
      <header className="flex justify-between items-center py-4 px-6 md:px-12">
        <div>
          {/* Logo */}
          <img src={logoInsuPlus} alt="Logo InsuPlus" className="w-40 h-auto object-contain bg-white px-3 py-1.5 rounded-xl shadow-sm" />
        </div>
        
        {/* Píldora central negra "Conectando la región" */}
        <div className="hidden md:flex items-center bg-black text-white px-4 py-1.5 rounded-full text-xs font-bold gap-2 shadow-md">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
          </svg>
          Conectando la región
        </div>

        {/* Botón Ingresar */}
        <Link to="/roles" className="bg-white text-black font-bold py-2 px-5 rounded-full hover:bg-gray-100 transition-colors text-sm shadow-md flex items-center gap-1">
          Ingresar <span className="font-extrabold text-lg leading-none">&gt;</span>
        </Link>
      </header>

      {/* SECCIÓN PRINCIPAL (HERO) */}
      <main className="flex-grow flex flex-col items-center px-4 pt-10 pb-16">
        
        {/* Título principal */}
        <h1 className="text-4xl md:text-5xl text-white text-center max-w-3xl leading-tight mb-8">
          Plataforma para <span className="text-black font-extrabold">productores locales</span> y empresas.
        </h1>

        {/* AQUÍ COLOCAMOS LA IMAGEN DE FONDO/HERO (hero-agro.png) */}
        <div className="w-full max-w-xl mb-6 relative">
          <img 
            src={heroAgro} 
            alt="Comunidad InsuPlus" 
            className="w-full h-auto object-cover shadow-2xl" 
          />
        </div>

        {/* Subtítulo */}
        <p className="text-black font-extrabold text-center text-lg md:text-xl max-w-2xl mb-16">
          Únete a InsuPlus. Emprendedores y pequeños negocios de la región ya están conectando con las empresas
        </p>

        {/* SECCIÓN DE LOS 3 ROLES CON SUS ICONOS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
          
          {/* Columna 1: Emprendedor */}
          <div className="flex flex-col items-center">
            <h2 className="text-white font-extrabold text-2xl mb-4">Emprendedor</h2>
            {/* AQUÍ COLOCAMOS LA IMAGEN DE EMPRENDEDOR */}
            <img src={iconEmprendedor} alt="Emprendedor" className="h-28 w-auto mb-4 drop-shadow-xl" />
            
            {/* Caja de texto translúcida */}
            <div className="bg-white/30 backdrop-blur-md rounded-[2.5rem] p-8 h-full flex items-center justify-center text-center shadow-lg w-full border border-white/20">
              <p className="text-black font-extrabold text-sm leading-snug">
                Transforma negocios informales en proveedores visibles y confiables.
              </p>
            </div>
          </div>

          {/* Columna 2: Productor */}
          <div className="flex flex-col items-center">
            <h2 className="text-white font-extrabold text-2xl mb-4">Productor</h2>
            {/* AQUÍ COLOCAMOS LA IMAGEN DE PRODUCTOR */}
            <img src={iconProductor} alt="Productor" className="h-28 w-auto mb-4 drop-shadow-xl" />
            
            <div className="bg-white/30 backdrop-blur-md rounded-[2.5rem] p-8 h-full flex items-center justify-center text-center shadow-lg w-full border border-white/20">
              <p className="text-black font-extrabold text-sm leading-snug">
                Potencializa tu producto con una mayor visualización en el mercado local
              </p>
            </div>
          </div>

          {/* Columna 3: Empresa */}
          <div className="flex flex-col items-center">
            <h2 className="text-white font-extrabold text-2xl mb-4">Empresa</h2>
            {/* AQUÍ COLOCAMOS LA IMAGEN DE EMPRESA */}
            <img src={iconEmpresa} alt="Empresa" className="h-28 w-auto mb-4 drop-shadow-xl" />
            
            <div className="bg-white/30 backdrop-blur-md rounded-[2.5rem] p-8 h-full flex items-center justify-center text-center shadow-lg w-full border border-white/20">
              <p className="text-black font-extrabold text-sm leading-snug">
                Reduce costos con Proveedores locales y verificados
              </p>
            </div>
          </div>

        </div>

        {/* Banner de Sello de Verificación */}
        <div className="bg-white rounded-2xl shadow-md max-w-4xl w-full p-8 flex flex-col md:flex-row gap-8 items-center border border-gray-100">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-insu-blue-dark mb-2">
              Nuestro sello de Verificación
            </h2>
            <h3 className="text-insu-green font-semibold mb-4">
              Construimos confianza, Perfiles verificados
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Facilitamos un proceso simple para validar tu negocio local y destacarlo en las búsquedas.
            </p>
            <ul className="space-y-3 text-sm font-medium text-gray-700">
              <li className="flex items-center gap-2">
                <span className="text-insu-green">✔</span> Validación de operación local
              </li>
              <li className="flex items-center gap-2">
                <span className="text-insu-green">✔</span> Destacado visual en los resultados
              </li>
              <li className="flex items-center gap-2">
                <span className="text-insu-green">✔</span> Mayor preferencia corporativa
              </li>
            </ul>
          </div>
          
        
          <div className="w-48 h-48 flex items-center justify-center">
          <img 
            src={iconVerification} 
            alt="Sello de Verificación InsuPlus" 
            className="w-full h-full object-contain drop-shadow-md" 
          />
        </div>
        </div>
      </main>

      {/* 3. FOOTER */}
      <footer className="bg-white border-t border-gray-200 mt-auto px-8 py-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© 2026 InsuPlus Zipaquirá. Todos los derechos reservados.</p>
          <div className="flex flex-col md:text-right text-center">
            <p className="font-semibold text-gray-700 mb-1">Contacto y Ayuda</p>
            <p>310 123 4567</p>
            <p>soporte@insuplus.co</p>
          </div>
        </div>
      </footer>
    </div>
  );
}