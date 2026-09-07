import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const normalizeRole = (value) => {
  if (!value) return 'emprendedor';

  const roleValue = String(value).toLowerCase();
  if (roleValue.includes('empresa')) return 'empresa';
  if (roleValue.includes('productor')) return 'productor';
  if (roleValue.includes('emprendedor')) return 'emprendedor';

  return roleValue;
};

const getRoleLabel = (role) => {
  const labels = {
    emprendedor: 'Emprendedor',
    productor: 'Productor',
    empresa: 'Empresa',
  };

  return labels[role] || 'Emprendedor';
};

const getProfileDisplayName = (profile, role) => {
  if (role === 'empresa') {
    return profile?.organizationName || profile?.name || profile?.user?.name || 'Empresa';
  }

  return profile?.name || profile?.user?.name || profile?.username || 'Usuario';
};

const getProfileDescription = (profile, role) => {
  if (role === 'emprendedor') {
    return profile?.businessIdea || profile?.description || 'Sin descripción registrada';
  }

  if (role === 'productor') {
    return profile?.offerings || profile?.description || 'Sin descripción registrada';
  }

  if (role === 'empresa') {
    return profile?.description || profile?.organizationDescription || 'Sin descripción registrada';
  }

  return profile?.description || 'Sin descripción registrada';
};

const getProfileUsername = (profile) => {
  return profile?.username || profile?.user?.username || profile?.user?.email?.split('@')[0] || 'usuario';
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const getAssetUrl = (path) => {
  if (!path) return null;
  return path.startsWith('http') ? path : `http://localhost:3000${path}`;
};

export default function Profile() {
  const navigate = useNavigate();
  
  // 1. Estados
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishSubmitting, setPublishSubmitting] = useState(false);
  const [publishForm, setPublishForm] = useState({
    title: '',
    description: '',
    type: 'PRODUCTO',
    municipality: '',
    price: '',
    categoryId: '1'
  });
  const [publicationImage, setPublicationImage] = useState(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState('');
  const [coverPhotoUrl, setCoverPhotoUrl] = useState('');
  const [currentRole, setCurrentRole] = useState(() => normalizeRole(localStorage.getItem('userRole')));
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    phone: '',
    address: '',
    description: '',
    organizationName: '',
    businessIdea: '',
    offerings: ''
  });

  // Obtener el ID dinámico desde localStorage (simulando que se guardó en el Login)
  // Si no hay ID, podríamos redirigir al login. Para pruebas, dejamos un fallback temporal.
  const storedUserId = localStorage.getItem('userId');
  const currentUserId = storedUserId ? parseInt(storedUserId, 10) : 22;

  const refreshProfile = async () => {
    if (!storedUserId) {
      setError('No hay un usuario activo para cargar el perfil.');
      return;
    }

    try {
      setIsRefreshing(true);
      setError(null);
      setSuccessMessage('');

      const response = await axios.get(`http://localhost:3000/api/v1/profiles/user/${currentUserId}`, {
        headers: getAuthHeaders()
      });

      const detectedRole = normalizeRole(
        response.data?.user?.role ||
        response.data?.user?.roles ||
        response.data?.role ||
        response.data?.roles ||
        localStorage.getItem('userRole') ||
        'emprendedor'
      );

      setCurrentRole(detectedRole);
      localStorage.setItem('userRole', detectedRole);
      localStorage.setItem('userName', response.data?.user?.name || response.data?.name || response.data?.user?.username || localStorage.getItem('userName') || 'Usuario');
      localStorage.setItem('userPhone', response.data?.phone || response.data?.user?.phone || '');
      setProfile(response.data);
      setProfilePhotoUrl(response.data?.profilePhotoUrl || '');
      setCoverPhotoUrl(response.data?.coverPhotoUrl || '');
    } catch (err) {
      console.error('Error al refrescar el perfil:', err);
      setError('No se pudo refrescar la información del perfil.');
    } finally {
      setIsRefreshing(false);
    }
  };

  // 3. Efecto para cargar datos
  useEffect(() => {
    if (!storedUserId) {
      console.warn("No se encontró userId en localStorage. Usando ID de respaldo.");
    }

    const fetchProfileData = async () => {
      try {
        setLoading(true);

        const endpointCandidates = [
          `http://localhost:3000/api/v1/profiles/user/${currentUserId}`,
          `http://localhost:3000/api/v1/profiles/${currentUserId}`,
          `http://localhost:3000/api/v1/users/${currentUserId}`
        ];

        let responseData = null;
        let lastError = null;

        for (const endpoint of endpointCandidates) {
          try {
            const response = await axios.get(endpoint, { headers: getAuthHeaders() });
            responseData = response.data;
            break;
          } catch (err) {
            lastError = err;
            if (err?.response?.status === 401 || err?.response?.status === 403) {
              localStorage.removeItem('token');
              localStorage.removeItem('userId');
              localStorage.removeItem('userRole');
              navigate('/login');
              return;
            }
          }
        }

        if (!responseData) {
          throw lastError;
        }

        const detectedRole = normalizeRole(
          responseData?.user?.role ||
          responseData?.user?.roles ||
          responseData?.role ||
          responseData?.roles ||
          localStorage.getItem('userRole') ||
          'emprendedor'
        );

        setCurrentRole(detectedRole);
        localStorage.setItem('userRole', detectedRole);
        localStorage.setItem('userName', responseData?.user?.name || responseData?.name || responseData?.user?.username || localStorage.getItem('userName') || 'Usuario');
        localStorage.setItem('userPhone', responseData?.phone || responseData?.user?.phone || '');
        setProfile(responseData);
        setProfilePhotoUrl(responseData?.profilePhotoUrl || '');
        setCoverPhotoUrl(responseData?.coverPhotoUrl || '');
      } catch (err) {
        console.error("Error al obtener el perfil:", err);
        setError("No se pudo cargar la información del perfil.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [currentUserId, storedUserId]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || profile.user?.name || '',
        username: profile.username || profile.user?.username || '',
        phone: profile.phone || '',
        address: profile.address || '',
        description: getProfileDescription(profile, currentRole),
        organizationName: profile.organizationName || profile.name || profile.user?.name || '',
        businessIdea: profile.businessIdea || '',
        offerings: profile.offerings || ''
      });
    }
  }, [profile, currentRole]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePublishFormChange = (event) => {
    const { name, value } = event.target;
    setPublishForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUploadProfilePhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', currentUserId);

    try {
      setUploadingPhoto(true);
      setError(null);
      const response = await axios.post('http://localhost:3000/api/v1/uploads/profile-photo', formData, {
        headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' }
      });
      setProfilePhotoUrl(response.data?.url || '');
      setSuccessMessage('Foto de perfil subida correctamente.');
    } catch (err) {
      console.error('Error al subir la foto de perfil:', err);
      setError(err?.response?.data?.message || 'No se pudo subir la foto de perfil.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUploadCoverPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', currentUserId);

    try {
      setUploadingCover(true);
      setError(null);
      const response = await axios.post('http://localhost:3000/api/v1/uploads/cover-photo', formData, {
        headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' }
      });
      setCoverPhotoUrl(response.data?.url || '');
      setSuccessMessage('Portada subida correctamente.');
    } catch (err) {
      console.error('Error al subir la portada:', err);
      setError(err?.response?.data?.message || 'No se pudo subir la portada.');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleCreatePublication = async (event) => {
    event.preventDefault();

    try {
      setPublishSubmitting(true);
      setError(null);

      const payload = {
        title: publishForm.title,
        description: publishForm.description,
        type: publishForm.type,
        municipality: publishForm.municipality,
        price: publishForm.price ? Number(publishForm.price) : null,
        userId: currentUserId,
        categoryId: Number(publishForm.categoryId) || 1
      };

      const publicationResponse = await axios.post('http://localhost:3000/api/v1/publications', payload, {
        headers: getAuthHeaders()
      });

      let uploadedImageUrl = '';

      if (publicationImage) {
        try {
          const imageForm = new FormData();
          imageForm.append('file', publicationImage);
          imageForm.append('publicationId', publicationResponse.data.id);
          const imageResponse = await axios.post('http://localhost:3000/api/v1/uploads/publication-image', imageForm, {
            headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' }
          });

          uploadedImageUrl = imageResponse.data?.url || '';

          await axios.post(`http://localhost:3000/api/v1/images/${publicationResponse.data.id}/images`, {
            url: uploadedImageUrl
          }, {
            headers: getAuthHeaders()
          });
        } catch (imageErr) {
          console.error('Error al adjuntar la imagen de la publicación:', imageErr);
        }
      }

      const createdPost = {
        id: publicationResponse.data?.id || Date.now(),
        tempId: Date.now(),
        title: payload.title,
        description: payload.description,
        type: payload.type,
        municipality: payload.municipality,
        price: payload.price,
        category: { name: 'General' },
        author: {
          name: localStorage.getItem('userName') || profile?.name || profile?.user?.name || formData.name || 'Usuario',
          phone: localStorage.getItem('userPhone') || profile?.phone || formData.phone || '',
          role: currentRole
        },
        imageUrl: uploadedImageUrl,
        images: uploadedImageUrl ? [{ url: uploadedImageUrl }] : []
      };

      localStorage.setItem('pendingDashboardPublication', JSON.stringify(createdPost));

      setShowPublishModal(false);
      setPublishForm({ title: '', description: '', type: 'PRODUCTO', municipality: '', price: '', categoryId: '1' });
      setPublicationImage(null);
      setSuccessMessage('Publicación creada correctamente.');
    } catch (err) {
      console.error('Error al crear publicación:', err);
      setError('No se pudo crear la publicación.');
    } finally {
      setPublishSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    navigate('/login');
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError(null);

      const payload = {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        description: formData.description
      };

      const profileId = profile?.id || profile?.profileId;
      const endpoint = profileId
        ? `http://localhost:3000/api/v1/profiles/${profileId}`
        : `http://localhost:3000/api/v1/profiles/user/${currentUserId}`;

      let responseData = null;

      try {
        const response = await axios.patch(endpoint, payload, { headers: getAuthHeaders() });
        responseData = response.data;
      } catch (err) {
        if (!profileId) {
          const fallbackResponse = await axios.get(`http://localhost:3000/api/v1/profiles/user/${currentUserId}`, {
            headers: getAuthHeaders()
          });
          const fallbackProfileId = fallbackResponse.data?.id || fallbackResponse.data?.profileId;
          if (fallbackProfileId) {
            const retryResponse = await axios.patch(`http://localhost:3000/api/v1/profiles/${fallbackProfileId}`, payload, {
              headers: getAuthHeaders()
            });
            responseData = retryResponse.data;
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }

      if (!responseData) {
        throw new Error('No se recibió respuesta del servidor.');
      }

      const nextProfile = {
        ...profile,
        ...responseData,
        name: formData.name || profile?.name || profile?.user?.name,
        username: formData.username || profile?.username || profile?.user?.username,
        phone: formData.phone || profile?.phone,
        address: formData.address || profile?.address,
        description: formData.description || profile?.description,
        organizationName: formData.organizationName || profile?.organizationName,
        businessIdea: currentRole === 'emprendedor' ? formData.description : profile?.businessIdea,
        offerings: currentRole === 'productor' ? formData.description : profile?.offerings
      };

      setProfile(nextProfile);
      localStorage.setItem('userName', formData.name || localStorage.getItem('userName') || '');
      setSuccessMessage('Perfil actualizado correctamente.');
      setIsEditing(false);
    } catch (err) {
      console.error('Error al guardar el perfil:', err);
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('userRole');
        navigate('/login');
        return;
      }
      setError('No se pudieron guardar los cambios del perfil.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex justify-center items-center font-bold text-insu-blue-dark">Cargando perfil...</div>;
  }

  const displayName = getProfileDisplayName(profile, currentRole);
  const displayDescription = getProfileDescription(profile, currentRole);
  const displayUsername = getProfileUsername(profile);

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center gap-4 bg-gray-50">
        <p className="text-red-500 font-bold">{error || "No tienes un perfil configurado."}</p>
        <button onClick={() => navigate('/crear-perfil')} className="bg-insu-blue text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-blue-700">
          Crear Perfil
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-col pb-12 font-sans">
      
      {/* 1. NAVBAR (Con Buscador e Iconos Superiores) */}
      <header className="flex justify-between items-center py-3 px-6 bg-white shadow-sm sticky top-0 z-50">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="text-xl font-extrabold text-insu-blue-dark tracking-tight">
            Insu<span className="text-insu-green">Plus</span>
          </span>
        </Link>

        {/* Buscador central */}
        <div className="hidden md:flex flex-grow max-w-xl mx-8">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </span>
            <input type="text" placeholder="Buscar un usuario, producto..." className="w-full bg-gray-100 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-insu-blue text-sm" />
          </div>
        </div>

        {/* Iconos de Acción y Perfil */}
        <div className="flex items-center gap-4">
          {/* Ajustes */}
          <button className="text-gray-500 hover:text-insu-blue"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></button>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-gray-200 px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-insu-blue"
          >
            Cerrar sesión
          </button>

          {/* Mensajes */}
          <button className="relative text-gray-500 hover:text-insu-blue">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full">3</span>
          </button>

          {/* Notificaciones */}
          <button className="relative text-gray-500 hover:text-insu-blue">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full">1</span>
          </button>

          {/* Avatar Pequeño */}
          <div className="w-9 h-9 bg-insu-blue-dark text-white rounded-full flex items-center justify-center font-bold ml-2 cursor-pointer border-2 border-white shadow-sm relative">
            {displayName ? displayName.charAt(0).toUpperCase() : 'U'}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ================= COLUMNA IZQUIERDA ================= */}
        <aside className="lg:col-span-3 space-y-6">
          
          {/* Tarjeta 1: Subir Foto de Perfil */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
            <label className="w-full cursor-pointer rounded-xl border-2 border-dashed border-gray-300 p-4 transition-colors hover:bg-gray-50">
              {profilePhotoUrl ? (
                <img src={getAssetUrl(profilePhotoUrl)} alt="Foto de perfil" className="mx-auto mb-3 h-24 w-24 rounded-full object-cover" />
              ) : (
                <div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-insu-blue text-3xl font-bold text-white">
                  {displayName ? displayName.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <div className="flex flex-col items-center justify-center">
                <svg className="mb-2 h-10 w-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                <span className="text-sm font-semibold text-gray-600">{uploadingPhoto ? 'Subiendo...' : 'Subir foto de perfil'}</span>
                <span className="mt-1 text-xs text-gray-400">PNG, JPG o WEBP</span>
              </div>
              <input type="file" accept="image/*" className="sr-only" onChange={handleUploadProfilePhoto} />
            </label>
          </div>

          {/* Tarjeta 2: Información Personal Básica */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-gray-900 text-lg">Información</h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={refreshProfile}
                  disabled={isRefreshing}
                  className="text-sm font-semibold text-gray-600 hover:text-insu-blue disabled:opacity-60"
                >
                  {isRefreshing ? 'Actualizando...' : 'Actualizar'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-sm text-insu-blue font-semibold hover:underline"
                >
                  Editar
                </button>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">Nombre</p>
                <p className="text-gray-800 text-sm font-medium">{displayName}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">Tipo de Perfil</p>
                {/*  el rol viene anidado desde la tabla users */}
                <p className="text-gray-800 text-sm font-medium">{getRoleLabel(currentRole)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">Descripción</p>
                <p className="text-gray-600 text-sm leading-relaxed">{displayDescription}</p>
              </div>
              {successMessage && (
                <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
                  {successMessage}
                </div>
              )}
            </div>
          </div>

          {/* Tarjeta 3: Contacto */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 text-lg mb-5">Contacto</h3>
            <ul className="space-y-4 text-sm text-gray-600">
              <li className="flex items-center gap-3">
                {/* Icono de Teléfono */}
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                <span>{profile.phone || 'No registrado'}</span>
              </li>
              <li className="flex items-center gap-3">
                {/* Icono de Ubicación */}
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                <span>{profile.address || 'No registrado'}</span>
              </li>
            </ul>
          </div>
        </aside>

        {/* ================= COLUMNA DERECHA (PRINCIPAL) ================= */}
        <section className="lg:col-span-9 space-y-6">
          
          {/* Banner y Encabezado de Perfil */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
            {/* Portada lista para subir */}
            <div className="relative h-48 w-full border-b border-gray-200 bg-gradient-to-r from-gray-100 via-gray-50 to-gray-200">
              {coverPhotoUrl ? (
                <img src={getAssetUrl(coverPhotoUrl)} alt="Portada del perfil" className="h-full w-full object-cover" />
              ) : null}
              <label className="absolute inset-0 m-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white/80 text-center text-gray-500 transition-colors hover:bg-white">
                <svg className="mb-2 h-10 w-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                <span className="text-sm font-semibold text-gray-700">{uploadingCover ? 'Subiendo...' : 'Subir portada'}</span>
                <span className="mt-1 text-xs text-gray-400">PNG, JPG o WEBP</span>
                <input type="file" accept="image/*" className="sr-only" onChange={handleUploadCoverPhoto} />
              </label>
            </div>

            <div className="px-6 pb-6 relative">
              {/* Avatar Flotante */}
              <div className="absolute -top-12 left-6">
                <div className="w-24 h-24 bg-white rounded-full p-1 shadow-md">
                   <div className="w-full h-full bg-insu-blue text-white rounded-full flex items-center justify-center text-4xl font-bold relative">
                     {displayName ? displayName.charAt(0).toUpperCase() : 'U'}
                     <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
                   </div>
                </div>
              </div>

              {/* Botones de Acción */}
              <div className="flex justify-end pt-4 gap-2">
                <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-gray-200">Ajustes</button>
                <button className="bg-insu-blue text-white px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 hover:bg-blue-700">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                  Compartir
                </button>
              </div>

              {/* Título y Nombre de Usuario */}
              <div className="mt-2">
                <h1 className="text-2xl font-extrabold text-gray-900">{displayName}</h1>
                <p className="text-gray-500 text-sm">@{displayUsername}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-insu-blue/10 px-3 py-1 text-xs font-semibold text-insu-blue-dark">
                    Accediendo como {getRoleLabel(currentRole)}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Sesión activa
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Botón para Publicar */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex-shrink-0 flex items-center justify-center text-gray-500 font-bold">
               {displayName ? displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <button 
              onClick={() => setShowPublishModal(true)} 
              className="bg-gray-100 hover:bg-gray-200 text-gray-500 text-left flex-grow py-3 px-4 rounded-full text-sm font-medium transition-colors"
            >
              ¿Qué producto o servicio quieres ofrecer hoy?
            </button>
          </div>

          {/* Sección de Publicaciones (Grid) */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">Mis Productos y Servicios</h2>
              <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">Activos</span>
            </div>

            {/* Grid simulado de publicaciones previas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              
              {/* Tarjeta Producto 1 (Simulada) */}
              <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
                <div className="h-40 bg-gray-100 relative">
                  {/* Etiqueta de precio o estado */}
                  <span className="absolute top-2 right-2 bg-white text-gray-700 text-xs font-bold px-2 py-1 rounded-md shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">Editar</span>
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-bold text-gray-800 text-sm">Ejemplo de Producto 1</h4>
                  <p className="text-xs text-gray-500 mt-1">Subido hace 2 días</p>
                </div>
              </div>

              {/* Tarjeta Producto 2 (Simulada) */}
              <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group cursor-pointer">
                <div className="h-40 bg-gray-100 relative">
                  <span className="absolute top-2 right-2 bg-white text-gray-700 text-xs font-bold px-2 py-1 rounded-md shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">Editar</span>
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                     <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-bold text-gray-800 text-sm">Ejemplo de Producto 2</h4>
                  <p className="text-xs text-gray-500 mt-1">Subido hace 1 semana</p>
                </div>
              </div>

              {/* Tarjeta para Agregar Nuevo */}
              <div onClick={() => setShowPublishModal(true)} className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:text-insu-blue hover:border-insu-blue hover:bg-blue-50 transition-colors cursor-pointer min-h-[220px]">
                <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                <span className="text-sm font-semibold">Subir Producto</span>
              </div>

            </div>
          </div>

        </section>
      </main>

      {showPublishModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 px-4 py-6">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Crear publicación</h3>
                <p className="text-sm text-gray-500">Comparte lo que ofreces con otros usuarios de InsuPlus.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleCreatePublication} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">Título</label>
                  <input
                    type="text"
                    name="title"
                    value={publishForm.title}
                    onChange={handlePublishFormChange}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">Tipo</label>
                  <select
                    name="type"
                    value={publishForm.type}
                    onChange={handlePublishFormChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                  >
                    <option value="PRODUCTO">Producto</option>
                    <option value="SERVICIO">Servicio</option>
                    <option value="NECESIDAD">Necesidad</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Descripción</label>
                <textarea
                  name="description"
                  rows="4"
                  value={publishForm.description}
                  onChange={handlePublishFormChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">Municipio</label>
                  <input
                    type="text"
                    name="municipality"
                    value={publishForm.municipality}
                    onChange={handlePublishFormChange}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">Precio</label>
                  <input
                    type="number"
                    name="price"
                    value={publishForm.price}
                    onChange={handlePublishFormChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Imagen de la publicación</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => setPublicationImage(event.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none"
                />
              </div>

              {error && <p className="text-sm font-semibold text-red-500">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPublishModal(false)}
                  className="rounded-full bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={publishSubmitting}
                  className="rounded-full bg-insu-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {publishSubmitting ? 'Creando...' : 'Publicar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditing && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 px-4 py-6">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Editar perfil</h3>
                <p className="text-sm text-gray-500">Actualiza tus datos y mantén tu información al día.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {currentRole === 'empresa' ? (
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">Nombre de la empresa</label>
                  <input
                    type="text"
                    name="organizationName"
                    value={formData.organizationName}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                  />
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">Nombre</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                  />
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">Usuario</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">Celular</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                  />
                </div>  
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  {currentRole === 'emprendedor' ? 'Idea de negocio' : currentRole === 'productor' ? 'Qué ofreces' : 'Descripción de la empresa'}
                </label>
                <textarea
                  name="description"
                  rows="4"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-insu-blue focus:ring-2 focus:ring-insu-blue/20"
                />
              </div>

              {error && <p className="text-sm font-semibold text-red-500">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-full bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-insu-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Guardar cambios
                </button>
              </div>
            </form>
          </div>
        </div>  
      )}
    </div>
  );
}