import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';

export default function Register() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Capturamos el rol elegido en la pantalla de Roles.jsx
  // Si no hay rol (alguien forzó la URL), por defecto asume 'emprendedor'
  const currentRole = location.state?.role || 'emprendedor';

  // Configuración de react-hook-form
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  
  // Para validar que las contraseñas coincidan
  const password = watch("password", "");

  // Función que procesará el registro
const onSubmitRegister = async (data) => {
    // 1. Aquí preparamos el Payload (los datos) exactamente como los espera tu backend PERN
    const payload = {
      email: data.email,
      password: data.password,
      passwordConfirmation: data.passwordConfirmation,
      phone: data.phone,
      role: currentRole, // 'emprendedor', 'productor' o 'empresa'
    };

    // 2. Lógica condicional basada en el rol (Aplicando la estructura de tu DB)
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
    try {
      // Puerto dónde esta corriendo el backend
      const response = await axios.post('http://localhost:3000/api/v1/auth/register', payload);
      
      console.log("Respuesta del servidor:", response.data);
      alert('¡Registro exitoso en InsuPlus!');
      
      // Tras un registro exitoso, lo ideal es enviarlo al Login para que inicie sesión
      navigate('/login', { state: { role: currentRole } });
      
    } catch (error) {
      console.error("Error en la petición:", error.response?.data);
      alert(error.response?.data?.message || 'Hubo un error al intentar registrar el usuario');
    }
    
  };

  // Título dinámico basado en el rol[cite: 1]
  const renderTitle = () => {
    if (currentRole === 'emprendedor') return "Registro emprendedor"; /*[cite: 1] */
    if (currentRole === 'productor') return "Registro productor"; /*[cite: 1] */
    return "Registro empresa"; /*[cite: 1] */
  };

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
              className="bg-insu-blue text-white font-bold py-3 px-12 rounded-full hover:bg-insu-blue-dark transition-all shadow-md w-full md:w-auto"
            >
              Continuar {/*[cite: 1] */}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}