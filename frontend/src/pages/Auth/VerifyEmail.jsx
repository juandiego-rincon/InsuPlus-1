import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import logoInsuPlus from '../../assets/logo.png';

const API_BASE_URL = 'http://localhost:3000/api/v1/auth';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const hasAttemptedVerification = useRef(false);

  const [status, setStatus] = useState(token ? 'loading' : 'missing');
  const [message, setMessage] = useState('');
  const [verifiedUser, setVerifiedUser] = useState(null);

  useEffect(() => {
    if (!token || hasAttemptedVerification.current) return;
    hasAttemptedVerification.current = true;

    const verify = async () => {
      try {
        const response = await axios.post(`${API_BASE_URL}/verify-email`, { token });
        setStatus('success');
        setVerifiedUser(response.data?.user || null);
        setMessage(
          response.data?.message ||
            '¡Registro exitoso en InsuPlus! Tu correo ha sido verificado y tu cuenta ya está activa.'
        );
      } catch (error) {
        const statusCode = error.response?.status;
        if (statusCode === 409) {
          setStatus('already_registered');
          setMessage(
            error.response?.data?.message ||
              'Esta cuenta ya se encuentra registrada en InsuPlus. Ya puedes iniciar sesión.'
          );
          return;
        }
        setStatus('error');
        setMessage(
          error.response?.data?.message ||
            'El enlace de verificación es inválido o ha expirado. Como tu cuenta aún no ha sido creada, vuelve a registrarte.'
        );
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-md border border-gray-100 text-center">
        <div className="flex justify-center mb-6">
          <img
            src={logoInsuPlus}
            alt="Logo InsuPlus"
            className="w-56 h-auto object-contain"
          />
        </div>

        {status === 'loading' && (
          <div className="space-y-4">
            <div className="w-10 h-10 mx-auto border-4 border-insu-blue border-t-transparent rounded-full animate-spin" />
            <h2 className="text-xl font-bold text-gray-800">Confirmando tu registro...</h2>
            <p className="text-sm text-gray-600">
              Por favor espera un momento mientras verificamos tu correo y creamos tu cuenta en InsuPlus.
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-insu-blue-dark">¡Registro exitoso en InsuPlus!</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{message}</p>
            {verifiedUser?.email && (
              <div className="rounded-xl bg-blue-50 border border-blue-100 px-4 py-2.5 text-sm text-insu-blue-dark">
                Cuenta creada para <strong>{verifiedUser.email}</strong>
                {verifiedUser.role ? ` (${verifiedUser.role})` : ''}
              </div>
            )}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="mt-2 bg-insu-blue text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 shadow-md transition-all w-full"
            >
              Ir a iniciar sesión
            </button>
          </div>
        )}

        {status === 'already_registered' && (
          <div className="space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-blue-100 text-insu-blue flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800">Tu cuenta ya está registrada</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{message}</p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="mt-2 bg-insu-blue text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 shadow-md transition-all w-full"
            >
              Ir a iniciar sesión
            </button>
          </div>
        )}

        {(status === 'error' || status === 'missing') && (
          <div className="space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800">
              {status === 'missing' ? 'Confirma tu registro' : 'No se pudo completar la verificación'}
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              {status === 'missing'
                ? 'Abre el enlace que enviamos a tu correo electrónico para confirmar tu cuenta. Mientras no lo hagas, tu cuenta no se creará en InsuPlus.'
                : message}
            </p>
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/roles')}
                className="w-full bg-insu-blue text-white font-bold py-3 px-6 rounded-full hover:bg-blue-700 shadow-md transition-all"
              >
                Registrarme nuevamente
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-sm font-medium text-gray-600 hover:text-insu-blue hover:underline"
              >
                Ir a iniciar sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
