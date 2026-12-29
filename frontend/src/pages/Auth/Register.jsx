import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import logoInsuPlus from '../../assets/logo.png';

export default function Register() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [pendingPayload, setPendingPayload] = useState(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  
  // Capturamos el rol elegido en la pantalla de Roles.jsx
  // Si no hay rol (alguien forzó la URL), por defecto asume 'emprendedor'
  const currentRole = location.state?.role || 'emprendedor';

  // Configuración de react-hook-form
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  
  // Para validar que las contraseñas coincidan
  const password = watch("password", "");

  // Función que procesará el registro
const onSubmitRegister = async (data) => {
    // 1. Aquí preparamos el Payload (los datos)
    const payload = {
      email: data.email,
      password: data.password,
      passwordConfirmation: data.passwordConfirmation,
      phone: data.phone,
      role: currentRole, // 'emprendedor', 'productor' o 'empresa'
    };

    // 2. Lógica condicional basada en el rol
    if (currentRole === 'empresa') {
      payload.organizationName = data.organizationName; // Requerimiento clave de tu backend
      payload.nit = data.nit;
      payload.description = data.description;
      payload.contact = data.contact; 
      payload.sector = data.sector;
    } else {
      payload.name = data.name; // Para Emprendedor y Productor
      payload.username = data.username; 
      payload.phone = data.phone;
      
      // Mapeamos los campos específicos según el diseño
      if (currentRole === 'emprendedor') {
        payload.businessIdea = data.businessIdea; // "Describe tu idea de negocio"
      } else if (currentRole === 'productor') {
        payload.offerings = data.offerings; // "Que ofreces"[cite: 1]
      }
    }

    console.log("Datos enviados al backend:", payload);
    
    // Petición Axios al backend
    setRegisterError('');
    setIsSubmitting(true);
    try {
      // Puerto dónde esta corriendo el backend
      const response = await axios.post('http://localhost:3000/api/v1/auth/register', payload);
      
      console.log("Respuesta del servidor:", response.data);
      setPendingPayload(payload);
      setRegisteredEmail(data.email);
      setResendMessage('');
      
    } catch (error) {
      console.error("Error en la petición:", error.response?.data);
      setRegisterError(error.response?.data?.message || 'Hubo un error al intentar registrar el usuario');
    } finally {
      setIsSubmitting(false);
    }
    
  };

  const handleResendVerification = async () => {
    if (!pendingPayload) return;
    setResendLoading(true);
    setResendMessage('');
    try {
      const response = await axios.post('http://localhost:3000/api/v1/auth/register', pendingPayload);
      setResendMessage(
        response.data?.message || 'Te enviamos un nuevo enlace de verificación.'
      );
    } catch (error) {
      setResendMessage(
        error.response?.data?.message || 'No se pudo reenviar el correo. Intenta más tarde.'
      );
    } finally {
      setResendLoading(false);
    }
  };

  // Título dinámico basado en el rol[cite: 1]
  const renderTitle = () => {
    if (currentRole === 'emprendedor') return "Registro emprendedor"; /*[cite: 1] */
    if (currentRole === 'productor') return "Registro productor"; /*[cite: 1] */
    return "Registro empresa"; /*[cite: 1] */
  };

  if (registeredEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
        <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-md border border-gray-100 text-center space-y-4">
          <div className="flex justify-center mb-2">
            <img src={logoInsuPlus} alt="Logo InsuPlus" className="w-52 h-auto object-contain" />
          </div>
          <div className="w-14 h-14 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-insu-blue-dark">¡Confirma tu correo!</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Enviamos un enlace de verificación a <strong>{registeredEmail}</strong>. Tu cuenta <strong>no se creará en InsuPlus</strong> hasta que hagas clic en el botón del correo para confirmar y completar tu registro.
          </p>
          {resendMessage && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-insu-blue-dark font-medium">
              {resendMessage}
            </div>
          )}
          <div className="pt-2 space-y-3">
            <button
              type="button"
              onClick={() => navigate('/login', { state: { role: currentRole } })}
              className="w-full bg-insu-blue text-white font-bold py-3 px-8 rounded-full hover:bg-insu-blue-dark transition-all shadow-md"
            >
              Ir a iniciar sesión
            </button>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resendLoading}
              className="w-full text-sm font-medium text-insu-blue hover:underline disabled:opacity-60"
            >
              {resendLoading ? 'Reenviando...' : '¿No te llegó? Reenviar correo de verificación'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRegisteredEmail('');
                setResendMessage('');
              }}
              className="w-full text-xs font-medium text-gray-500 hover:text-gray-700 hover:underline"
            >
              Corregir correo o volver al formulario
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4 relative py-10">
      
      {/* Tarjeta de Registro */}
      <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-lg relative z-10 border border-gray-100">
        
        {/* Cabecera del formulario */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-insu-blue">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <h2 className="text-2xl font-bold text-insu-blue-dark">
            {renderTitle()}
          </h2>
          <div className="w-6"></div> {/* Espaciador para centrar el título */}
        </div>

        {registerError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 font-medium">
            {registerError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmitRegister)} className="space-y-4">
          
          {/* CAMPOS CONDICIONALES SEGÚN EL ROL */}
          {currentRole === 'empresa' ? (
            <>
              {/* Campos específicos para Empresa[cite: 1] */}
              <div>
                <input 
                  type="text" placeholder="Nombre Empresa o Negocio" /*[cite: 1] */
                  className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
                  {...register("organizationName", { required: true })}
                />
                {errors.organizationName && <span className="text-red-500 text-sm">Este campo es requerido</span>}
              </div>
              <div>
                <input 
                  type="text" placeholder="NIT - campo opcional en caso de ser negocio" /*[cite: 1] */
                  className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
                  {...register("nit")}
                />
              </div>
              <div>
                <input 
                  type="text" placeholder="Sector" /*[cite: 1] */
                  className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
                  {...register("sector")}
                />
                {errors.sector && <span className="text-red-500 text-sm">Este campo es requerido</span>}
              </div>
              <div>
                <input 
                  type="text" placeholder="Contacto" /*[cite: 1] */
                  className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
                  {...register("contact")}
                />
                {errors.contact && <span className="text-red-500 text-sm">Este campo es requerido</span>}
              </div>
              <div>
                <textarea 
                  placeholder="Descripción de la empresa o negocio" /*[cite: 1] */
                  rows="3"
                  className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none resize-none"
                  {...register("description")}
                />
              </div>
            </>
          ) : (
            <>
              {/* Campos para Emprendedor y Productor[cite: 1] */}
              <div>
                <input 
                  type="text" placeholder="Nombre Completo" /*[cite: 1] */
                  className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
                  {...register("name", { required: true })}
                />
                {errors.name && <span className="text-red-500 text-sm">Este campo es requerido</span>}
              </div>
              <div>
                <input 
                  type="text" placeholder="Nombre usuario" /*[cite: 1] */
                  className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
                  {...register("username")}
                />
                {errors.username && <span className="text-red-500 text-sm">Este campo es requerido</span>}
              </div>
              <div>
            <input 
              type="tel" placeholder="Número de celular" /*[cite: 1] */
              className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
              {...register("phone")}
            />
          </div>
            </>
          )}

          {/* CAMPOS COMUNES PARA TODOS LOS ROLES[cite: 1] */}
          <div>
            <input 
              type="email" placeholder="Correo electronico" /*[cite: 1] */
              className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
              {...register("email", { required: true })}
            />
            {errors.email && <span className="text-red-500 text-sm">Este campo es requerido</span>}
          </div>
          
          {currentRole === 'emprendedor' && (
            <div>
              <textarea 
                placeholder="Describe tu idea de negocio" /*[cite: 1] */
                rows="2"
                className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none resize-none"
                {...register("businessIdea")}
              />
            </div>
          )}
          {currentRole === 'productor' && (
            <div>
              <textarea 
                placeholder="Que ofreces" /*[cite: 1] */
                rows="2"
                className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none resize-none"
                {...register("offerings")}
              />
            </div>
          )}

          {/* CONTRASEÑAS[cite: 1] */}
          <div>
            <input 
              type="password" placeholder="Contraseña" /*[cite: 1] */
              className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
              {...register("password", { required: true, minLength: 6 })}
            />
            {errors.password && <span className="text-red-500 text-xs px-2">La contraseña debe tener al menos 6 caracteres una mayuscula,un numero,un caracter especial</span>}
          </div>
          <div>
            <input 
              type="password" placeholder="Verifica tu Contraseña" /*[cite: 1] */
              className="w-full bg-gray-100 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none"
              {...register("passwordConfirmation", { 
                required: true,
                validate: value => value === password || "Las contraseñas no coinciden"
              })}
            />
            {errors.passwordConfirmation && <span className="text-red-500 text-xs px-2">{errors.passwordConfirmation.message}</span>}
          </div>

          {/* Botón Submit[cite: 1] */}
          <div className="pt-4 flex justify-center">
            <button 
              type="submit"
              disabled={isSubmitting}
              className="bg-insu-blue text-white font-bold py-3 px-12 rounded-full hover:bg-insu-blue-dark transition-all shadow-md w-full md:w-auto disabled:opacity-60"
            >
              {isSubmitting ? 'Registrando...' : 'Continuar'} {/*[cite: 1] */}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}