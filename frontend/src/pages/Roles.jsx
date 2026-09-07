import { useNavigate } from 'react-router-dom';
import iconCampo from '../assets/campo.png';
import iconEmprendedor from '../assets/emprendedor.png';
import iconProductor from '../assets/productor.png';
import iconEmpresa from '../assets/empresa.png';

export default function Roles() {
  const navigate = useNavigate();

  // Función para manejar la selección del rol y redirigir
  const handleRoleSelection = (selectedRole) => {
    // Redirigimos al login y pasamos el rol en el estado de la navegación
    navigate('/login', { state: { role: selectedRole } });
  };

  return (
    <div className="min-h-screen bg-insu-bg flex flex-col items-center justify-center p-6">
      {/* IMAGEN DE FONDO TRASLÚCIDA */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">
        <img 
          src={iconCampo} 
          alt="Fondo InsuPlus" 
          className="w-full h-full object-cover opacity-30 scale-105 filter blur-[2px]" 
        />
      </div>

      {/* CONTENEDOR DE TU INTERFAZ (Z-10 para quedar sobre el fondo) */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full"></div>
      
      {/* Encabezado de la página */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-black mb-6 drop-shadow-sm">
            ¿Cómo quieres ingresar?
          </h1>
          <p className="text-2xl text-black font-bold leading-snug">
            Elige tu perfil para <br />
            continuar en <span className="text-insu-blue">Insu</span><span className="text-green-500">Plus</span>
          </p>
        </div>

      {/* Contenedor de las tarjetas de roles */}
        <div className="flex flex-col gap-5 w-full max-w-md px-4">
          
          {/* Tarjeta 1: Emprendedor */}
          <button
            onClick={() => handleRoleSelection('emprendedor')}
            className="w-full bg-[#e2e5e8]/95 border border-gray-400 rounded-2xl py-3 px-4 shadow-[0_5px_15px_rgba(0,0,0,0.15)] hover:bg-gray-300 hover:scale-105 transition-all flex items-center"
          >
            {/* Contenedor del icono (Izquierda) */}
            <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center">
              <img
                src={iconEmprendedor}
                alt="Icono Emprendedor"
                className="w-full h-full object-contain drop-shadow-sm"
              />
            </div>
            {/* Contenedor de texto (Centrado en el resto del botón) */}
            <div className="flex-1 flex flex-col items-center justify-center text-center pr-6">
              <h2 className="text-[1.35rem] font-extrabold text-black mb-1">
                Soy emprendedor
              </h2>
              <p className="text-black text-[0.85rem] font-medium leading-tight">
                Tengo una idea de negocio y busco a<br />quien vender
              </p>
            </div>
          </button>

          {/* Tarjeta 2: Productor */}
          <button
            onClick={() => handleRoleSelection('productor')}
            className="w-full bg-[#e2e5e8]/95 border border-gray-400 rounded-2xl py-3 px-4 shadow-[0_5px_15px_rgba(0,0,0,0.15)] hover:bg-gray-300 hover:scale-105 transition-all flex items-center"
          >
            <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center">
              <img
                src={iconProductor}
                alt="Icono Productor"
                className="w-full h-full object-contain drop-shadow-sm"
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center text-center pr-6">
              <h2 className="text-[1.35rem] font-extrabold text-black mb-1">
                Soy productor
              </h2>
              <p className="text-black text-[0.85rem] font-medium leading-tight">
                Quiero ofrecer mi producto a mas<br />clientes
              </p>
            </div>
          </button>

          {/* Tarjeta 3: Empresa */}
          <button
            onClick={() => handleRoleSelection('empresa')}
            className="w-full bg-[#e2e5e8]/95 border border-gray-400 rounded-2xl py-3 px-4 shadow-[0_5px_15px_rgba(0,0,0,0.15)] hover:bg-gray-300 hover:scale-105 transition-all flex items-center"
          >
            <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center">
              <img
                src={iconEmpresa}
                alt="Icono Empresa"
                className="w-full h-full object-contain drop-shadow-sm"
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center text-center pr-6">
              <h2 className="text-[1.35rem] font-extrabold text-black mb-1">
                Soy empresa
              </h2>
              <p className="text-black text-[0.85rem] font-medium leading-tight">
                Busco proveedores que me brinden<br />productos de calidad
              </p>
            </div>
          </button>

        </div>
    </div>
  );
}