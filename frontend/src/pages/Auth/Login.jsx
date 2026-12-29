import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import logoInsuPlus from '../../assets/logo.png';
import axios from 'axios';

const normalizeRole = (value) => {
  if (!value) return 'emprendedor';

  const roleValue = String(value).toLowerCase();
  if (roleValue.includes('admin')) return 'admin';
  if (roleValue.includes('empresa')) return 'empresa';
  if (roleValue.includes('productor')) return 'productor';
  if (roleValue.includes('emprendedor')) return 'emprendedor';

  return roleValue;
};

export default function Login({ forceRole } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [loginError, setLoginError] = useState('');
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendFeedback, setResendFeedback] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Si se entra por /admin/login usamos forceRole='admin';
  // de lo contrario tomamos el rol del estado de navegación o 'emprendedor'.
  const selectedRole = forceRole || location.state?.role || 'emprendedor';
  const isAdminLogin = forceRole === 'admin';

  // Inicializamos react-hook-form
  const { register, handleSubmit, formState: { errors } } = useForm();

  // Función que se ejecuta al dar clic en "Continuar"
  const onSubmitLogin = async (data) => {
    console.log("Datos de acceso:", data);
    try {
      // Si se entra por /admin/login enviamos role: 'admin' para validación estricta.
      // En /login normal el backend identifica el rol real desde la base de datos.
      const payload = isAdminLogin
        ? { email: data.email, password: data.password, role: 'admin' }
        : { email: data.email, password: data.password };
      const response = await axios.post('http://localhost:3000/api/v1/auth/login', payload);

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
      setNeedsVerificationEmail('');
      setResendFeedback('');
      // Redirigimos al panel admin si el rol es 'admin', de lo contrario al dashboard
      if (normalizedRole === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }

    } catch (error) {
      console.error("Error en el login:", error);
      const status = error.response?.status;
      setResendFeedback('');
      if (status === 403) {
        setNeedsVerificationEmail(data.email || '');
      } else {
        setNeedsVerificationEmail('');
      }
      setLoginError(error.response?.data?.message || 'Correo o contraseña incorrectos o el rol no coincide con la cuenta.');
    }
  };

  const handleResendVerification = async () => {
    if (!needsVerificationEmail) return;
    setResendLoading(true);
    setResendFeedback('');
    try {
      const response = await axios.post('http://localhost:3000/api/v1/auth/resend-verification', {
        email: needsVerificationEmail
      });
      setResendFeedback(
        response.data?.message ||
          'Si el correo está registrado y pendiente de verificación, recibirás un nuevo enlace.'
      );
    } catch (error) {
      setResendFeedback(
        error.response?.data?.message ||
          'No se pudo reenviar el correo de verificación. Intenta más tarde.'
      );
    } finally {
      setResendLoading(false);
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
          {isAdminLogin ? 'Acceso Administrador' : 'Ingresa tus datos'}
        </h2>

        {loginError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 font-medium space-y-2">
            <p>{loginError}</p>
            {needsVerificationEmail && (
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resendLoading}
                className="text-insu-blue underline font-semibold hover:text-insu-blue-dark disabled:opacity-60"
              >
                {resendLoading ? 'Enviando enlace...' : 'Reenviar correo de verificación'}
              </button>
            )}
          </div>
        )}

        {resendFeedback && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700 font-medium">
            {resendFeedback}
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
            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'}
                className="w-full bg-gray-200 text-gray-800 border-0 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-insu-blue outline-none transition-all"
                {...register("password", { required: true })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                className="absolute inset-y-0 right-0 flex items-center px-3.5 text-gray-600 hover:text-insu-blue transition-colors"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && <span className="text-red-500 text-sm">Este campo es requerido</span>}
          </div>

          {/* Botones de acción */}
          <div className={`flex flex-col sm:flex-row ${isAdminLogin ? 'justify-center' : 'justify-between'} items-center gap-4 pt-4`}>
            
            {/* Botón de Registro (oculto en /admin/login) */}
            {!isAdminLogin && (
              <button 
                type="button"
                onClick={handleGoToRegister}
                className="bg-insu-blue-dark text-white font-semibold py-2 px-4 rounded-xl hover:bg-blue-900 w-full sm:w-auto text-sm text-center transition-colors leading-tight"
              >
                Soy nuevo<br/>usuario<br/>Registrarme {/* */}
              </button>
            )}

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
          <Link to="/recuperar-password" className="text-gray-600 text-sm font-medium hover:text-insu-blue hover:underline transition-colors">
            Olvidaste tu contraseña
          </Link>
        </div>

      </div>
    </div>
  );
}