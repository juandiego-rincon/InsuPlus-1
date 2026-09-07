import { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroAgro from '../assets/hero-agro.png';
import axios from 'axios';

const getAssetUrl = (path) => {
  if (!path) return null;
  if (typeof path !== 'string') return null;
  return path.startsWith('http') ? path : `http://localhost:3000${path}`;
};

const getPostImageUrl = (post) => {
  const imageCandidates = [
    post?.imageUrl,
    post?.image,
    post?.coverImageUrl,
    post?.coverPhotoUrl,
    post?.photoUrl,
    post?.images?.[0]?.url,
    post?.images?.[0]?.imageUrl,
    post?.images?.[0]?.path,
    post?.media?.[0]?.url,
    post?.publicationImages?.[0]?.url,
    post?.publicationImages?.[0]?.path,
  ];

  const selectedImage = imageCandidates.find(Boolean);
  return getAssetUrl(selectedImage);
};

const getPostAuthorName = (post) => {
  return post?.author?.name || post?.user?.name || post?.authorName || post?.author_name || post?.createdBy?.name || post?.ownerName || post?.name || 'Usuario';
};

const getPostAuthorPhone = (post) => {
  return post?.author?.phone || post?.user?.phone || post?.phone || post?.authorPhone || post?.contactPhone || post?.user?.telefono || '';
};

const getStoredPendingPublication = () => {
  try {
    const rawValue = localStorage.getItem('pendingDashboardPublication');
    if (!rawValue) return null;

    const parsedValue = JSON.parse(rawValue);
    localStorage.removeItem('pendingDashboardPublication');
    return parsedValue;
  } catch (err) {
    console.error('No se pudo leer la publicación pendiente del dashboard:', err);
    return null;
  }
};

const buildDashboardData = (responseData) => {
  const pendingPublication = getStoredPendingPublication();

  if (!pendingPublication) {
    return responseData;
  }

  const existingPosts = Array.isArray(responseData?.latestPosts) ? responseData.latestPosts : [];
  const alreadyExists = existingPosts.some((post) => post.id === pendingPublication.id || post.tempId === pendingPublication.tempId);

  if (alreadyExists) {
    return responseData;
  }

  return {
    ...responseData,
    latestPosts: [pendingPublication, ...existingPosts]
  };
};

export default function Dashboard() {
  const navigate = useNavigate();

  // 1. Estados para almacenar los datos que enviará tu DashboardService
  const [dashboardData, setDashboardData] = useState({
    featuredPosts: [],
    latestPosts: [],
    recommendedPosts: [],
    notifications: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('todos');
  const [currentUser, setCurrentUser] = useState({
    name: localStorage.getItem('userName') || 'Usuario',
    role: localStorage.getItem('userRole') || 'emprendedor'
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    navigate('/login');
  };

  const filters = [
    { key: 'todos', label: 'Todos' },
    { key: 'emprendedor', label: 'Emprendedores' },
    { key: 'productor', label: 'Productores' },
    { key: 'empresa', label: 'Empresas' }
  ];

  const getPostAuthorRole = (post) => {
    const roleValue =
      post?.author?.role ||
      post?.author?.type ||
      post?.role ||
      post?.authorRole ||
      post?.userRole ||
      '';

    return String(roleValue).toLowerCase();
  };

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'todos') {
      return dashboardData.latestPosts;
    }

    return dashboardData.latestPosts.filter((post) => {
      const role = getPostAuthorRole(post);
      return role === activeFilter || role.includes(activeFilter);
    });
  }, [activeFilter, dashboardData.latestPosts]);

  //  Efecto para obtener la información apenas cargue la página
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Recuperamos el token que se guardo en el localStorage durante el Login
        const token = localStorage.getItem('token');

        if (!token) {
          // Si alguien entra por URL sin haberse logueado, lo devolvemos al login
          navigate('/login');
          return;
        }

        // Petición al backend enviando el token en las cabeceras (Headers)
        const response = await axios.get('http://localhost:3000/api/v1/dashboard', {
          headers: {
            Authorization: `Bearer ${token}` // Esto es obligatorio para pasar el passport.authenticate
          }
        });

        const userRole = response.data?.user?.role || response.data?.user?.roles || localStorage.getItem('userRole') || 'emprendedor';
        const userName = response.data?.user?.name || localStorage.getItem('userName') || 'Usuario';

        localStorage.setItem('userRole', userRole);
        localStorage.setItem('userName', userName);
        setCurrentUser({ name: userName, role: userRole });

        // Guardamos los datos reales en el estado
        setDashboardData(buildDashboardData(response.data));
        setLoading(false);

      } catch (err) {
        console.error("Error al cargar el dashboard:", err);
        setError("Hubo un problema al cargar las publicaciones.");
        setLoading(false);

        // Si el token expiró o es incorrecto (Error 401), cerramos sesión forzadamente
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      }
    };

    fetchDashboardData();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-insu-bg flex flex-col">

      {/* 1. NAVBAR (Navegación Superior) */}
      <header className="flex justify-between items-center py-3 px-6 bg-white shadow-sm sticky top-0 z-50">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold text-insu-blue tracking-tight">
            Insu<span className="text-insu-green">Plus</span>
          </span>
        </Link>

        {/* Enlaces centrales */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link to="/dashboard" className="text-insu-green font-bold border-b-2 border-insu-green pb-1">Inicio</Link> {/* */}
          <Link to="/about" className="hover:text-insu-blue transition-colors">Sobre InsuPlus</Link>
          <Link to="/support" className="hover:text-insu-blue transition-colors">Soporte</Link>
        </nav>

        {/* Búsqueda y Perfil */}
        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <input
              type="text"
              placeholder="Buscar"
              className="bg-gray-100 rounded-full py-1.5 px-4 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-insu-blue w-48"
            />
            {/* Ícono de lupa */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 absolute left-3 top-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-semibold text-gray-800">{currentUser.name}</span>
              <span className="text-xs text-gray-500">{currentUser.role === 'empresa' ? 'Empresa' : currentUser.role === 'productor' ? 'Productor' : 'Emprendedor'}</span>
            </div>
            <Link to="/profile" className="w-10 h-10 bg-insu-blue-dark text-white rounded-full flex items-center justify-center font-bold hover:ring-2 hover:ring-offset-2 hover:ring-insu-blue transition-all">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                />
              </svg>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-gray-200 px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-insu-blue"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      {/* 2. BANNER PRINCIPAL */}
      <section className="bg-green-100 p-8 md:p-16 relative overflow-hidden flex items-center">
        <div className="max-w-xl relative z-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-insu-blue-dark mb-6 leading-tight">
            Descubre conecta e impulsa lo local en Insuplus 
          </h1>
        </div>

        {/* Espacio reservado para la ilustración derecha del granjero/oficinista */}
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-[30%] max-w-[720px] pointer-events-none">
          <img src={heroAgro} alt="Ilustración del granjero" className="h-full w-full object-cover object-right scale-[1.06]" />
        </div>
      </section>

      {/*  SECCIÓN DE EXPLORACIÓN Y FEED */}
      <main className="flex-grow p-6 md:p-8 max-w-7xl mx-auto w-full">

        {/* Filtros tipo "Píldoras"[cite: 1] */}
        <div className="flex gap-3 overflow-x-auto pb-4 mb-6">
          {filters.map((filter) => {
            const isActive = activeFilter === filter.key;

            return (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={`px-6 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shadow-sm transition-colors ${
                  isActive
                    ? 'bg-insu-blue text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Grid de contenido mixto */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">


          {/* Lógica de renderizado condicional */}
          {loading ? (
            <div className="col-span-full text-center py-10 text-gray-500 font-medium">
              Cargando publicaciones de la región...
            </div>
          ) : error ? (
            <div className="col-span-full text-center py-10 text-red-500 font-medium">
              {error}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="col-span-full text-center py-10 text-gray-500 font-medium">
              No hay publicaciones para este filtro en este momento.
            </div>
          ) : (
            filteredPosts.map((post) => {
              const postImageUrl = getPostImageUrl(post);

              return (
                <div key={post.id || post.tempId} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
                  <div className={`text-[10px] font-bold px-3 py-1.5 uppercase tracking-wider text-white ${post.type === 'PRODUCTO' ? 'bg-insu-green' : post.type === 'SERVICIO' ? 'bg-insu-blue' : 'bg-orange-500'}`}>
                    {post.type}
                  </div>
                  {postImageUrl ? (
                    <img src={postImageUrl} alt={post.title} className="h-40 w-full object-cover bg-gray-100" />
                  ) : (
                    <div className="h-40 w-full bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center text-gray-400 text-sm font-medium">
                      Sin imagen
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-1 gap-2">
                      <h3 className="font-bold text-lg text-slate-900 line-clamp-2">{post.title}</h3>
                      {post.price && (
                        <span className="text-insu-blue font-bold text-sm bg-blue-50 px-2 py-0.5 rounded whitespace-nowrap">${Number(post.price).toLocaleString('es-CO')}</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mb-3 flex items-center gap-1 font-medium">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      </svg>
                      {post.municipality}
                    </p>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3 flex-1">{post.description}</p>
                    <div className="mt-auto pt-3 border-t border-gray-100 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-gray-800 truncate">{getPostAuthorName(post)}</span>
                        {getPostAuthorPhone(post) && (
                          <span className="block text-[11px] text-gray-500 truncate">{getPostAuthorPhone(post)}</span>
                        )}
                      </div>
                      <span className="text-[10px] bg-gray-100 px-2 py-1 rounded-full text-gray-600 whitespace-nowrap font-medium">{post.category?.name || 'General'}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

    </div>
  );
}