import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function AboutInsuPlus() {
  return (
    <div className="min-h-screen bg-sky-100 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-4xl bg-white rounded-[28px] shadow-xl overflow-hidden border border-sky-200">
        <div className="bg-sky-100 px-8 py-8 md:px-12 md:py-10 flex flex-col md:flex-row items-center md:items-start justify-center gap-8">
          <div className="flex-shrink-0">
            <img src={logo} alt="Logo de InsuPlus" className="w-40 h-40 md:w-48 md:h-48 object-contain" />
          </div>

          <div className="flex-1 max-w-xl rounded-2xl bg-white/80 border border-sky-200 px-6 py-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-700 mb-3">
              Sobre InsuPlus
            </p>
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 leading-tight">
              Plataforma web que comunica a productores, emprendedores y empresas.
            </h1>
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
