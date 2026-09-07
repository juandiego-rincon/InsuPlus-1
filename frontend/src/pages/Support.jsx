import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

const contactItems = [
  {
    label: 'Teléfono',
    value: '+57 300 000 0000',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0-1.24 1.01-2.25 2.25-2.25h2.16c.98 0 1.84.68 2.04 1.64l.35 1.42a1.5 1.5 0 01-.43 1.5l-1.3 1.3a15.75 15.75 0 006.77 6.77l1.3-1.3a1.5 1.5 0 011.5-.43l1.42.35c.96.2 1.64 1.06 1.64 2.04v2.16c0 1.24-1.01 2.25-2.25 2.25h-.38C9.45 20.25 3.75 14.55 3.75 6.63V2.25H2.25z" />
      </svg>
    )
  },
  {
    label: 'Correo',
    value: 'soporte@insuplus.com',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0a2.25 2.25 0 00-2.25-2.25h-15a2.25 2.25 0 00-2.25 2.25m19.5 0l-9.75 7.5-9.75-7.5" />
      </svg>
    )
  }
];

export default function Support() {
  return (
    <div className="min-h-screen bg-sky-100 px-6 py-10 md:py-16 flex items-center justify-center">
      <div className="w-full max-w-4xl bg-white rounded-[28px] shadow-xl border border-sky-200 overflow-hidden">
        <div className="bg-sky-100 px-8 py-8 md:px-12 md:py-10">
          <div className="flex flex-col items-center">
            <img src={logo} alt="Logo de InsuPlus" className="w-36 h-36 md:w-44 md:h-44 object-contain -mt-2 mb-6" />

            <div className="w-full max-w-xl rounded-2xl bg-white/80 border border-sky-200 px-6 py-8 shadow-sm text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-700 mb-3">
                Soporte
              </p>
              <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 mb-8">
                Información de contacto
              </h2>

              <div className="flex flex-col items-center gap-4">
                {contactItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-3 rounded-full border border-sky-200 bg-sky-50 px-5 py-3 text-slate-700 shadow-sm">
                    <span className="text-sky-700">{item.icon}</span>
                    <div className="text-left">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">{item.label}</p>
                      <p className="text-sm font-medium">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 md:px-12 text-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-full bg-insu-blue text-white px-6 py-2.5 font-semibold shadow-sm hover:bg-blue-700 transition-colors"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
