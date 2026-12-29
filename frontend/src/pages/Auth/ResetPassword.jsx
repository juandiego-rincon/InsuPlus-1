import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import logoInsuPlus from '../../assets/logo.png';

const API_BASE_URL = 'http://localhost:3000/api/v1/auth';
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
        />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
}

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  // Estado para solicitar enlace (sin token)
  const [email, setEmail] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestFeedback, setRequestFeedback] = useState({ type: '', text: '' });

  // Estado para restablecer contraseña (con token)
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccessMessage, setResetSuccessMessage] = useState('');

  const handleRequestLink = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setRequestFeedback({ type: 'error', text: 'Ingresa tu correo electrónico.' });
      return;
    }

    setRequestLoading(true);
    setRequestFeedback({ type: '', text: '' });
    try {
      const response = await axios.post(`${API_BASE_URL}/recovery`, {
        email: email.trim()
      });
      setRequestFeedback({
        type: 'success',
        text:
          response.data?.message ||
          'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.'
      });
    } catch (error) {
      setRequestFeedback({
        type: 'error',
        text:
          error.response?.data?.message ||
          'No se pudo procesar la solicitud de recuperación. Intenta nuevamente más tarde.'
      });
    } finally {
      setRequestLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetError('');

    if (!PASSWORD_REGEX.test(password)) {
      setResetError(
        'La contraseña debe tener entre 8 y 20 caracteres, al menos una mayúscula, una minúscula, un número y un carácter especial (@$!%*?&).'
      );
      return;
    }

    if (password !== passwordConfirmation) {
      setResetError('Las contraseñas no coinciden.');
      return;
    }

    setResetLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/reset-password`, {
        token,
        password,
        passwordConfirmation
      });
      setResetSuccessMessage(
        response.data?.message || 'Contraseña actualizada exitosamente. Ya puedes iniciar sesión.'
      );
      setPassword('');
      setPasswordConfirmation('');
    } catch (error) {
      setResetError(
        error.response?.data?.message ||
          'El enlace para restablecer la contraseña es inválido o ha expirado.'
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-md border border-gray-100">
        <div className="flex justify-center mb-6">
          <img src={logoInsuPlus} alt="Logo InsuPlus" className="w-56 h-auto object-contain" />
        </div>

        {!token ? (
          <div className="space-y-5">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-800">Recuperar contraseña</h2>
              <p className="text-sm text-gray-600 mt-2">
                Ingresa el correo de tu cuenta y te enviaremos un enlace para crear una nueva contraseña.
              </p>
            </div>

            {requestFeedback.text && (
              <div
                className={`rounded-xl border px-3 py-2 text-sm font-medium ${
                  requestFeedback.type === 'success'
                    ? 'border-green-200 bg-green-50 text-green-700'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {requestFeedback.text}
              </div>
            )}

            <form onSubmit={handleRequestLink} className="space-y-4">
              <div>
                <label className="block text-gray-800 font-bold mb-2 text-sm">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu_correo@ejemplo.com"
                  required
                  className="w-full bg-gray-200 text-gray-800 border-0 rounded-xl px-4 py-3 focus:ring-2 focus:ring-insu-blue outline-none transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={requestLoading}
                className="w-full bg-insu-blue text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 shadow-md transition-all disabled:opacity-60"
              >
                {requestLoading ? 'Enviando enlace...' : 'Enviar enlace de recuperación'}
              </button>
            </form>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="text-sm font-medium text-gray-600 hover:text-insu-blue hover:underline"
              >
                Volver a iniciar sesión
              </Link>
            </div>
          </div>
        ) : resetSuccessMessage ? (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800">¡Contraseña actualizada!</h2>
            <p className="text-sm text-gray-600">{resetSuccessMessage}</p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="mt-2 w-full bg-insu-blue text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 shadow-md transition-all"
            >
              Ir a iniciar sesión
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-800">Crea tu nueva contraseña</h2>
              <p className="text-sm text-gray-600 mt-2">
                Debe tener entre 8 y 20 caracteres, mayúscula, minúscula, número y un carácter especial (@$!%*?&).
              </p>
            </div>

            {resetError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 font-medium space-y-2">
                <p>{resetError}</p>
                {resetError.toLowerCase().includes('inválido') ||
                resetError.toLowerCase().includes('expirado') ? (
                  <button
                    type="button"
                    onClick={() => {
                      setResetError('');
                      navigate('/recuperar-password', { replace: true });
                    }}
                    className="text-insu-blue underline font-semibold hover:text-insu-blue-dark"
                  >
                    Solicitar un nuevo enlace
                  </button>
                ) : null}
              </div>
            )}

            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-800 font-bold mb-2 text-sm">
                  Nueva contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-gray-200 text-gray-800 border-0 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-insu-blue outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-gray-600 hover:text-insu-blue transition-colors"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-800 font-bold mb-2 text-sm">
                  Confirmar nueva contraseña
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    required
                    className="w-full bg-gray-200 text-gray-800 border-0 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-insu-blue outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    className="absolute inset-y-0 right-0 flex items-center px-3.5 text-gray-600 hover:text-insu-blue transition-colors"
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={resetLoading}
                className="w-full bg-insu-blue text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 shadow-md transition-all disabled:opacity-60"
              >
                {resetLoading ? 'Actualizando...' : 'Guardar nueva contraseña'}
              </button>
            </form>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="text-sm font-medium text-gray-600 hover:text-insu-blue hover:underline"
              >
                Volver a iniciar sesión
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
