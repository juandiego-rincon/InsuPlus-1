import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import logoInsuPlus from '../../assets/logo.png';
import axios from 'axios';

const normalizeRole = (value) => {
  if (!value) return 'emprendedor';

  const roleValue = String(value).toLowerCase();
  if (roleValue.includes('empresa')) return 'empresa';
  if (roleValue.includes('productor')) return 'productor';
  if (roleValue.includes('emprendedor')) return 'emprendedor';

  return roleValue;
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loginError, setLoginError] = useState('');
  
  // Extraemos el rol que viene de la pantalla anterior. 
  // Si alguien entra directamente a /login, definimos 'emprendedor' por defecto.
  const selectedRole = location.state?.role || 'emprendedor';

  // Inicializamos react-hook-form
  const { register, handleSubmit, formState: { errors } } = useForm();

  // Función que se ejecuta al dar clic en "Continuar"
  const onSubmitLogin = async (data) => {
    console.log("Datos de acceso:", data);
    try {
      // Hacemos la petición al backend login
      const response = await axios.post('http://localhost:3000/api/v1/auth/login', {
        email: data.email,
        password: data.password,
        role: selectedRole
      });

      console.log("Respuesta del login:", response.data);

      const userData = response.data?.user || response.data;
      const normalizedRole = normalizeRole(
        userData?.role ||
        userData?.roles ||
        response.data?.role ||
        response.data?.roles ||
        selectedRole
      );

      // Si el backend responde con éxito, guardamos la sesión del usuario
      if (response.data?.token) {
        localStorage.setItem('token', response.data.token);
      }

      const userId = userData?.id || userData?.userId || response.data?.userId || response.data?.id;
      if (userId) {
        localStorage.setItem('userId', String(userId));
      }

      localStorage.setItem('userRole', normalizedRole);
      if (userData?.name) {
        localStorage.setItem('userName', userData.name);
      }
      if (userData?.email) {
        localStorage.setItem('userEmail', userData.email);
      }

      setLoginError('');
      // SOLO si el login fue exitoso, redirigimos al dashboard
      navigate('/dashboard');

    } catch (error) {
      console.error("Error en el login:", error);
      setLoginError(error.response?.data?.message || 'Correo o contraseña incorrectos o el rol no coincide con la cuenta.');
    }
  };

  // Función para redirigir a la vista de Registro
  const handleGoToRegister = () => {
    // Redirigimos a /register y le pasamos el rol para que muestre el formulario correcto
    navigate('/register', { state: { role: selectedRole } });
  };

  return (
    /* Contenedor principal con fondo (puedes reemplazar la clase bg-blue-50 con una imagen de fondo luego) */
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4 relative">
      
      {/* Sugerencia para el fondo de naturaleza del prototipo: 
          Agrega una imagen en src/assets y usa bg-[url('/ruta-imagen.jpg')] bg-cover bg-center 
      */}

      {/* Tarjeta central del Login */}
      <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-md relative z-10 border border-gray-100">
        
        {/* Logo superior */}
        <div className="flex justify-center mb-6">
          <div className="flex flex-col items-center">
             {/* Icono representativo de InsuPlus */}
            <img 
              src={logoInsuPlus} 
              alt="Logo InsuPlus" 
              className="w-60 h-auto object-contain" 
            />
            
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Ingresa tus datos {/* */}
        </h2>

        {loginError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 font-medium">
            {loginError}
          </div>
        )}

        {/* Formulario manejado por react-hook-form */}
        <form onSubmit={handleSubmit(onSubmitLogin)} className="space-y-5">
          
          {/* Campo Correo */}
          <div>
            <label className="block text-gray-800 font-bold mb-2 text-lg">
              Correo: {/* */}
            </label>
            <input 
              type="email" 
              className="w-full bg-gray-200 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none transition-all"
              {...register("email", { required: true })}
            />
            {errors.email && <span className="text-red-500 text-sm">Este campo es requerido</span>}
          </div>

          {/* Campo Contraseña */}
          <div>
            <label className="block text-gray-800 font-bold mb-2 text-lg">
              Contraseña: {/* */}
            </label>
            <input 
              type="password" 
              className="w-full bg-gray-200 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none transition-all"
              {...register("password", { required: true })}
            />
            {errors.password && <span className="text-red-500 text-sm">Este campo es requerido</span>}
          </div>

          {/* Botones de acción */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4">
            
            {/* Botón de Registro */}
            <button 
              type="button"
              onClick={handleGoToRegister}
              className="bg-insu-blue-dark text-white font-semibold py-2 px-4 rounded-xl hover:bg-blue-900 w-full sm:w-auto text-sm text-center transition-colors leading-tight"
            >
              Soy nuevo<br/>usuario<br/>Registrarme {/* */}
            </button>

            {/* Botón de Continuar */}
            <button 
              type="submit"
              className="bg-insu-blue text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 w-full sm:w-auto shadow-md transition-all hover:shadow-lg"
            >
              Continuar {/* */}
            </button>
          </div>
        </form>

        {/* Enlace de recuperación */}
        <div className="mt-8 text-center">
          <a href="#olvide-password" className="text-gray-600 text-sm font-medium hover:text-insu-blue hover:underline transition-colors">
            Olvidaste tu contraseña {/*[cite: 1] */}
          </a>
        </div>

      </div>
    </div>
  );
}