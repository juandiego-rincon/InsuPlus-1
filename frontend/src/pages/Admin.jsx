import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import logoInsuPlus from '../assets/logo.png';

const API_BASE_URL = 'http://localhost:3000/api/v1/admin';

const normalizeRole = (user) => String(user?.role?.role || user?.roles || '').trim().toLowerCase();

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const NAV_ITEMS = [
  { id: 'overview', label: 'Resumen' },
  { id: 'users', label: 'Usuarios' },
  { id: 'emprendedores', label: 'Emprendedores' },
  { id: 'productores', label: 'Productores' },
  { id: 'empresas', label: 'Empresas/Comercios' },
  { id: 'posts', label: 'Publicaciones' },
  { id: 'reports', label: 'Reportes' }
];

function DonutChart({ segments }) {
  const total = segments.reduce((sum, item) => sum + item.value, 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-sm text-gray-400">
        Sin usuarios de tipo emprendedor, productor o empresa registrados.
      </div>
    );
  }

  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
      <svg viewBox="0 0 160 160" className="w-44 h-44 shrink-0 -rotate-90">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="26"
        />
        {segments.map((segment) => {
          if (segment.value === 0) return null;
          const fraction = segment.value / total;
          const dash = fraction * circumference;
          const strokeDashoffset = -offset;
          offset += dash;

          return (
            <circle
              key={segment.label}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="26"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={strokeDashoffset}
            />
          );
        })}
      </svg>

      <div className="space-y-3 w-full sm:w-auto">
        {segments.map((segment) => {
          const pct = ((segment.value / total) * 100).toFixed(1);
          return (
            <div key={segment.label} className="flex items-center justify-between gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: segment.color }}
                />
                <span className="font-medium text-gray-700">{segment.label}</span>
              </div>
              <span className="font-bold text-gray-900">
                {segment.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Admin() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [forbidden, setForbidden] = useState(false);

  const [metrics, setMetrics] = useState({
    users: 0,
    publications: 0,
    organizations: 0
  });
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [reports, setReports] = useState({
    publicationsByMunicipality: [],
    usersByStatus: []
  });

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    navigate('/admin/login');
  }, [navigate]);

  const fetchAdminData = useCallback(async () => {
    const token = localStorage.getItem('token');
    const storedRole = (localStorage.getItem('userRole') || '').toLowerCase();

    if (!token) {
      navigate('/admin/login');
      return;
    }

    if (storedRole !== 'admin') {
      setForbidden(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    setForbidden(false);

    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [dashboardRes, usersRes, postsRes, reportsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/dashboard`, { headers }),
        axios.get(`${API_BASE_URL}/users`, { headers }),
        axios.get(`${API_BASE_URL}/posts`, { headers }),
        axios.get(`${API_BASE_URL}/reports`, { headers })
      ]);

      setMetrics(dashboardRes.data?.metrics || { users: 0, publications: 0, organizations: 0 });
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
      setPosts(Array.isArray(postsRes.data) ? postsRes.data : []);
      setReports({
        publicationsByMunicipality: Array.isArray(reportsRes.data?.publicationsByMunicipality)
          ? reportsRes.data.publicationsByMunicipality
          : [],
        usersByStatus: Array.isArray(reportsRes.data?.usersByStatus)
          ? reportsRes.data.usersByStatus
          : []
      });
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        handleLogout();
        return;
      }
      if (status === 403) {
        setForbidden(true);
        return;
      }
      setError(err.response?.data?.message || 'No se pudieron cargar los datos de administración.');
    } finally {
      setLoading(false);
    }
  }, [handleLogout, navigate]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  // Cálculos 100% reales derivados de la respuesta del backend
  const roleCounts = useMemo(() => {
    let emprendedores = 0;
    let productores = 0;
    let empresas = 0;
    let admins = 0;

    users.forEach((user) => {
      const role = normalizeRole(user);
      if (role === 'emprendedor') emprendedores += 1;
      else if (role === 'productor') productores += 1;
      else if (role === 'empresa') empresas += 1;
      else if (role === 'admin') admins += 1;
    });

    return { emprendedores, productores, empresas, admins };
  }, [users]);

  const donutSegments = useMemo(
    () => [
      { label: 'Emprendedores', value: roleCounts.emprendedores, color: '#0b44b8' },
      { label: 'Productores', value: roleCounts.productores, color: '#70c244' },
      { label: 'Empresas/Comercios', value: roleCounts.empresas, color: '#9c6ade' }
    ],
    [roleCounts]
  );

  // Actividad reciente real (mezcla de usuarios y publicaciones ordenados por fecha)
  const recentActivity = useMemo(() => {
    const userEvents = users.map((u) => ({
      id: `user-${u.id}`,
      title: 'Nuevo usuario registrado',
      detail: `${u.email} se ha registrado como ${u.role?.role || u.roles}`,
      createdAt: u.createdAt || null
    }));

    const postEvents = posts.map((p) => ({
      id: `post-${p.id}`,
      title: 'Nueva publicación',
      detail: `${p.title} (${p.type}) — ${p.municipality}`,
      createdAt: p.createdAt || null
    }));

    return [...userEvents, ...postEvents]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);
  }, [users, posts]);

  // Registros recientes reales
  const recentUsers = useMemo(
    () => [...users].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5),
    [users]
  );

  // Filtro de usuarios según sección del menú y buscador superior
  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const role = normalizeRole(u);
      if (activeSection === 'emprendedores' && role !== 'emprendedor') return false;
      if (activeSection === 'productores' && role !== 'productor') return false;
      if (activeSection === 'empresas' && role !== 'empresa') return false;

      if (!query) return true;
      return (
        String(u.email || '').toLowerCase().includes(query) ||
        role.includes(query) ||
        String(u.id).includes(query)
      );
    });
  }, [users, activeSection, searchQuery]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return posts;
    return posts.filter(
      (p) =>
        String(p.title || '').toLowerCase().includes(query) ||
        String(p.municipality || '').toLowerCase().includes(query) ||
        String(p.type || '').toLowerCase().includes(query) ||
        String(p.author?.email || '').toLowerCase().includes(query) ||
        String(p.category?.name || '').toLowerCase().includes(query)
    );
  }, [posts, searchQuery]);

  const maxMunicipalityTotal = useMemo(() => {
    const totals = reports.publicationsByMunicipality.map((m) => Number(m.total) || 0);
    return Math.max(...totals, 1);
  }, [reports.publicationsByMunicipality]);

  if (forbidden) {
    return (
      <div className="min-h-screen bg-insu-bg flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-extrabold text-gray-900 mb-3">Acceso denegado</h1>
          <p className="text-gray-600 mb-6">
            Tu cuenta no tiene permisos de administrador para acceder a este panel.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-insu-blue text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-800 transition-colors"
            >
              Ir al Dashboard
            </button>
            <button
              onClick={handleLogout}
              className="bg-gray-200 text-gray-800 font-semibold px-5 py-2.5 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Cambiar cuenta
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isUserTableSection = ['users', 'emprendedores', 'productores', 'empresas'].includes(activeSection);
  const currentUserLabel = localStorage.getItem('userEmail') || 'Administrador';

  const selectSection = (id) => {
    setActiveSection(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f4f6fa] flex text-gray-800">
      {/* Overlay móvil */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar azul oscuro (prototipo) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#03054f] text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 flex flex-col items-center border-b border-white/15">
          <img
            src={logoInsuPlus}
            alt="InsuPlus"
            className="h-12 w-auto object-contain bg-white/95 rounded-xl px-3 py-1.5"
          />
          <div className="mt-4 w-full text-center bg-[#0d4a9e] rounded-lg py-2 px-3 text-sm font-semibold shadow">
            Panel Administrativo
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-blue-200/80 font-semibold mb-3 px-2">
              Gestión
            </p>
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => selectSection(item.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeSection === item.id
                        ? 'bg-[#0d4a9e] text-white shadow-sm'
                        : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/20 pt-5">
            <p className="text-xs uppercase tracking-wider text-blue-200/80 font-semibold mb-3 px-2">
              Sistema
            </p>
            <ul className="space-y-1">
              <li>
                <button
                  onClick={fetchAdminData}
                  disabled={loading}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Actualizando...' : 'Actualizar datos'}
                </button>
              </li>
              <li>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-200 hover:bg-red-500/20 transition-colors"
                >
                  Cerrar sesión
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </aside>

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header superior */}
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen((prev) => !prev)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-700"
                aria-label="Abrir menú"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 leading-tight">
                  ¡Bienvenido Administrador!
                </h1>
                <p className="text-xs sm:text-sm text-gray-500">
                  Aquí tienes un resumen general de la plataforma
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar usuario o publicación..."
                className="w-full sm:w-64 bg-gray-100 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-insu-blue"
              />
              <div className="hidden sm:flex items-center gap-2 pl-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-200 to-green-300 flex items-center justify-center font-bold text-insu-blue-dark text-sm">
                  AD
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-gray-900">InsuPlus</p>
                  <p className="text-[11px] text-gray-500 truncate max-w-[160px]" title={currentUserLabel}>
                    {currentUserLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          {/* 4 tarjetas KPI reales (estilo prototipo) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 100-8 4 4 0 000 8zm6-2a3 3 0 10-6 0" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600">Usuarios registrados</p>
                <p className="text-3xl font-extrabold text-gray-900">{loading ? '—' : metrics.users}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l1-5h16l1 5M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M9 20v-6h6v6" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600">Emprendedores</p>
                <p className="text-3xl font-extrabold text-gray-900">
                  {loading ? '—' : roleCounts.emprendedores}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center shrink-0">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 22V12m0 0C12 7 7 4 3 4c0 4 3 8 9 8zm0 0c0-5 5-8 9-8 0 4-3 8-9 8z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600">Productores</p>
                <p className="text-3xl font-extrabold text-gray-900">
                  {loading ? '—' : roleCounts.productores}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0H5m-2 0h2m4-12h2m-2 4h2m4-4h2m-2 4h2" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600">Empresas/comercios</p>
                <p className="text-3xl font-extrabold text-gray-900">
                  {loading ? '—' : roleCounts.empresas}
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-500 font-medium">
              Cargando información real desde el backend...
            </div>
          ) : (
            <>
              {/* Vista: Resumen (prototipo) */}
              {activeSection === 'overview' && (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Estadísticas generales reales */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-gray-900">Estadísticas generales</h2>
                        <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                          Datos reales
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-3 mb-5">
                        <div className="rounded-xl bg-blue-50 p-3 text-center">
                          <p className="text-xs text-blue-700 font-semibold">Usuarios</p>
                          <p className="text-xl font-extrabold text-blue-900">{metrics.users}</p>
                        </div>
                        <div className="rounded-xl bg-green-50 p-3 text-center">
                          <p className="text-xs text-green-700 font-semibold">Publicaciones</p>
                          <p className="text-xl font-extrabold text-green-900">{metrics.publications}</p>
                        </div>
                        <div className="rounded-xl bg-purple-50 p-3 text-center">
                          <p className="text-xs text-purple-700 font-semibold">Organizaciones</p>
                          <p className="text-xl font-extrabold text-purple-900">{metrics.organizations}</p>
                        </div>
                      </div>

                      <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                        Publicaciones por municipio
                      </p>
                      {reports.publicationsByMunicipality.length === 0 ? (
                        <p className="text-sm text-gray-400 py-4">Sin publicaciones registradas.</p>
                      ) : (
                        <div className="space-y-3">
                          {reports.publicationsByMunicipality.map((item) => {
                            const count = Number(item.total) || 0;
                            const widthPct = Math.round((count / maxMunicipalityTotal) * 100);
                            return (
                              <div key={item.municipality} className="space-y-1">
                                <div className="flex justify-between text-xs font-medium text-gray-700">
                                  <span>{item.municipality}</span>
                                  <span className="font-bold">{count}</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                  <div
                                    className="bg-insu-blue h-2.5 rounded-full"
                                    style={{ width: `${widthPct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Usuarios por tipo (Donut chart real) */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                      <h2 className="text-lg font-bold text-gray-900 mb-2">Usuarios por tipo</h2>
                      <DonutChart segments={donutSegments} />
                    </div>
                  </div>

                  {/* Actividad reciente real */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Actividad reciente</h2>
                    {recentActivity.length === 0 ? (
                      <p className="text-sm text-gray-400">No hay actividad registrada aún.</p>
                    ) : (
                      <ul className="space-y-4">
                        {recentActivity.map((event) => (
                          <li
                            key={event.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-gray-100 last:border-0 pb-3 last:pb-0"
                          >
                            <div>
                              <p className="text-sm font-bold text-gray-900">{event.title}</p>
                              <p className="text-sm text-gray-600">{event.detail}</p>
                            </div>
                            <span className="text-xs text-gray-400 shrink-0">
                              {formatDate(event.createdAt)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Registros recientes y estado de usuarios */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                      <h2 className="text-lg font-bold text-gray-900 mb-4">Registros recientes</h2>
                      {recentUsers.length === 0 ? (
                        <p className="text-sm text-gray-400">Sin usuarios registrados.</p>
                      ) : (
                        <ul className="space-y-3">
                          {recentUsers.map((user) => (
                            <li key={user.id} className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-sm shrink-0 uppercase">
                                {(user.email || '?')[0]}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-gray-900 truncate">{user.email}</p>
                                <p className="text-xs text-gray-500">
                                  {user.role?.role || user.roles} • {formatDate(user.createdAt)}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                      <h2 className="text-lg font-bold text-gray-900 mb-4">Usuarios por estado</h2>
                      {reports.usersByStatus.length === 0 ? (
                        <p className="text-sm text-gray-400">Sin datos disponibles.</p>
                      ) : (
                        <div className="space-y-3">
                          {reports.usersByStatus.map((item) => (
                            <div
                              key={String(item.status)}
                              className="flex items-center justify-between rounded-xl px-4 py-3 bg-gray-50 border border-gray-100"
                            >
                              <span className="text-sm font-semibold text-gray-700">
                                {item.status ? 'Usuarios activos' : 'Usuarios inactivos'}
                              </span>
                              <span
                                className={`text-lg font-extrabold ${
                                  item.status ? 'text-green-600' : 'text-red-600'
                                }`}
                              >
                                {item.total}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* Vistas: Usuarios / Emprendedores / Productores / Empresas */}
              {isUserTableSection && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="font-bold text-gray-800">
                      {NAV_ITEMS.find((i) => i.id === activeSection)?.label} ({filteredUsers.length})
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                        <tr>
                          <th className="px-6 py-3">ID</th>
                          <th className="px-6 py-3">Correo</th>
                          <th className="px-6 py-3">Rol</th>
                          <th className="px-6 py-3">Estado</th>
                          <th className="px-6 py-3">Fecha registro</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                              No se encontraron usuarios.
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 font-medium">{user.id}</td>
                              <td className="px-6 py-4">{user.email}</td>
                              <td className="px-6 py-4">
                                <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-insu-blue">
                                  {user.role?.role || user.roles}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                                    user.status
                                      ? 'bg-green-50 text-green-700'
                                      : 'bg-red-50 text-red-700'
                                  }`}
                                >
                                  {user.status ? 'Activo' : 'Inactivo'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-gray-500">{formatDate(user.createdAt)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Vista: Publicaciones */}
              {activeSection === 'posts' && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="font-bold text-gray-800">Publicaciones ({filteredPosts.length})</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                        <tr>
                          <th className="px-6 py-3">ID</th>
                          <th className="px-6 py-3">Título</th>
                          <th className="px-6 py-3">Tipo</th>
                          <th className="px-6 py-3">Municipio</th>
                          <th className="px-6 py-3">Autor</th>
                          <th className="px-6 py-3">Categoría</th>
                          <th className="px-6 py-3">Fecha</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredPosts.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                              No se encontraron publicaciones.
                            </td>
                          </tr>
                        ) : (
                          filteredPosts.map((post) => (
                            <tr key={post.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 font-medium">{post.id}</td>
                              <td className="px-6 py-4 font-semibold text-gray-800">{post.title}</td>
                              <td className="px-6 py-4">{post.type}</td>
                              <td className="px-6 py-4">{post.municipality}</td>
                              <td className="px-6 py-4">{post.author?.email || '—'}</td>
                              <td className="px-6 py-4">{post.category?.name || '—'}</td>
                              <td className="px-6 py-4 text-gray-500">{formatDate(post.createdAt)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Vista: Reportes */}
              {activeSection === 'reports' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h2 className="font-bold text-gray-800 mb-4">Publicaciones por municipio</h2>
                    {reports.publicationsByMunicipality.length === 0 ? (
                      <p className="text-sm text-gray-500">Sin datos disponibles.</p>
                    ) : (
                      <ul className="divide-y divide-gray-100">
                        {reports.publicationsByMunicipality.map((item) => (
                          <li
                            key={item.municipality}
                            className="py-3 flex items-center justify-between text-sm"
                          >
                            <span className="font-medium text-gray-700">{item.municipality}</span>
                            <span className="font-bold text-insu-blue">{item.total}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h2 className="font-bold text-gray-800 mb-4">Usuarios por estado</h2>
                    {reports.usersByStatus.length === 0 ? (
                      <p className="text-sm text-gray-500">Sin datos disponibles.</p>
                    ) : (
                      <ul className="divide-y divide-gray-100">
                        {reports.usersByStatus.map((item) => (
                          <li
                            key={String(item.status)}
                            className="py-3 flex items-center justify-between text-sm"
                          >
                            <span className="font-medium text-gray-700">
                              {item.status ? 'Activos' : 'Inactivos'}
                            </span>
                            <span className="font-bold text-insu-blue-dark">{item.total}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
