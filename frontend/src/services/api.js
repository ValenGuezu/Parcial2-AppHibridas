/**
 * Servicio API - Separación de lógica de interacción con APIs
 * Centraliza todas las peticiones HTTP al backend
 */

// URL base de la API (puede configurarse desde variables de entorno)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://back-y-front-apphibridas.onrender.com/api';

/**
 * Obtiene el token JWT del localStorage
 */
const getToken = () => {
  return localStorage.getItem('token');
};

/**
 * Limpia el token inválido del localStorage
 */
const clearInvalidToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  // Redirigir al login si estamos en una ruta protegida
  if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
    window.location.href = '/login';
  }
};

/**
 * Realiza una petición HTTP con autenticación automática
 * @param {string} endpoint - Endpoint relativo (ej: '/auth/login')
 * @param {object} options - Opciones de fetch (method, body, headers, etc.)
 * @returns {Promise<Response>}
 */
const fetchWithAuth = async (endpoint, options = {}) => {
  const token = getToken();
  
  // Configurar headers por defecto
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  // Agregar token de autenticación si existe
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Realizar petición
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  // Si el token es inválido (401), limpiar y redirigir
  if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/register') {
    console.warn('⚠️ Token inválido o expirado. Limpiando sesión...');
    clearInvalidToken();
  }

  return response;
};

/**
 * Servicios de Autenticación
 */
export const authService = {
  /**
   * Registra un nuevo usuario
   * @param {object} userData - { nombre, email, password }
   * @returns {Promise<object>} { data, token }
   */
  register: async (userData) => {
    const response = await fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        nombre: userData.nombre,
        email: userData.email,
        password: userData.password
      })
    });

    const data = await response.json();
    
    console.log('📡 Respuesta del servidor (/auth/register):', {
      status: response.status,
      ok: response.ok,
      data: data
    });
    
    if (!response.ok) {
      console.error('❌ Error en registro:', data);
      throw new Error(data.msg || data.error || 'Error al registrar usuario');
    }

    return data;
  },

  /**
   * Inicia sesión
   * @param {object} credentials - { email, password }
   * @returns {Promise<object>} { data, token }
   */
  login: async (credentials) => {
    const response = await fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al iniciar sesión');
    }

    return data;
  },

  /**
   * Obtiene el perfil del usuario autenticado
   * @returns {Promise<object>} { data }
   */
  getProfile: async () => {
    const response = await fetchWithAuth('/auth/me');

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al obtener perfil');
    }

    return data;
  }
};

/**
 * Servicios de Agentes
 */
export const agenteService = {
  /**
   * Obtiene todos los agentes
   * @param {object} filters - Filtros opcionales (rol, nombre)
   * @returns {Promise<array>}
   */
  getAll: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/agentes?${queryParams}` : '/agentes';
    
    const response = await fetchWithAuth(endpoint);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al obtener agentes');
    }

    return data;
  },

  /**
   * Obtiene un agente por ID
   * @param {string} id - ID del agente
   * @returns {Promise<object>}
   */
  getById: async (id) => {
    const response = await fetchWithAuth(`/agentes/${id}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al obtener agente');
    }

    return data;
  },

  /**
   * Crea un nuevo agente
   * @param {object} agenteData - Datos del agente
   * @returns {Promise<object>}
   */
  create: async (agenteData) => {
    const response = await fetchWithAuth('/agentes', {
      method: 'POST',
      body: JSON.stringify(agenteData)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al crear agente');
    }

    return data;
  },

  /**
   * Actualiza un agente
   * @param {string} id - ID del agente
   * @param {object} agenteData - Datos actualizados
   * @returns {Promise<object>}
   */
  update: async (id, agenteData) => {
    const response = await fetchWithAuth(`/agentes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(agenteData)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al actualizar agente');
    }

    return data;
  },

  /**
   * Elimina un agente
   * @param {string} id - ID del agente
   * @returns {Promise<object>}
   */
  delete: async (id) => {
    const response = await fetchWithAuth(`/agentes/${id}`, {
      method: 'DELETE'
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al eliminar agente');
    }

    return data;
  }
};

/**
 * Servicios de Roles
 */
export const rolService = {
  /**
   * Obtiene todos los roles
   * @returns {Promise<array>}
   */
  getAll: async () => {
    const response = await fetchWithAuth('/roles');
    const data = await response.json();
    
    console.log('📡 Respuesta del servidor (/roles):', {
      status: response.status,
      ok: response.ok,
      data: data
    });
    
    if (!response.ok) {
      console.error('❌ Error en respuesta:', data);
      throw new Error(data.msg || data.error || 'Error al obtener roles');
    }

    // Asegurar que siempre devolvemos un array
    return Array.isArray(data) ? data : [];
  },

  /**
   * Obtiene un rol por ID
   * @param {string} id - ID del rol
   * @returns {Promise<object>}
   */
  getById: async (id) => {
    const response = await fetchWithAuth(`/roles/${id}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al obtener rol');
    }

    return data;
  },

  /**
   * Crea un nuevo rol
   * @param {object} rolData - Datos del rol
   * @returns {Promise<object>}
   */
  create: async (rolData) => {
    const response = await fetchWithAuth('/roles', {
      method: 'POST',
      body: JSON.stringify(rolData)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al crear rol');
    }

    return data;
  },

  /**
   * Actualiza un rol
   * @param {string} id - ID del rol
   * @param {object} rolData - Datos actualizados
   * @returns {Promise<object>}
   */
  update: async (id, rolData) => {
    const response = await fetchWithAuth(`/roles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(rolData)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al actualizar rol');
    }

    return data;
  },

  /**
   * Elimina un rol
   * @param {string} id - ID del rol
   * @returns {Promise<object>}
   */
  delete: async (id) => {
    const response = await fetchWithAuth(`/roles/${id}`, {
      method: 'DELETE'
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al eliminar rol');
    }

    return data;
  }
};

/**
 * Servicios de Usuarios
 */
export const usuarioService = {
  /**
   * Obtiene todos los usuarios
   * @returns {Promise<array>}
   */
  getAll: async () => {
    const response = await fetchWithAuth('/usuarios');
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al obtener usuarios');
    }

    return data;
  },

  /**
   * Obtiene un usuario por ID
   * @param {string} id - ID del usuario
   * @returns {Promise<object>}
   */
  getById: async (id) => {
    const response = await fetchWithAuth(`/usuarios/${id}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al obtener usuario');
    }

    return data;
  },

  /**
   * Crea un nuevo usuario
   * @param {object} usuarioData - Datos del usuario
   * @returns {Promise<object>}
   */
  create: async (usuarioData) => {
    const response = await fetchWithAuth('/usuarios', {
      method: 'POST',
      body: JSON.stringify(usuarioData)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al crear usuario');
    }

    return data;
  },

  /**
   * Actualiza un usuario
   * @param {string} id - ID del usuario
   * @param {object} usuarioData - Datos actualizados
   * @returns {Promise<object>}
   */
  update: async (id, usuarioData) => {
    const response = await fetchWithAuth(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(usuarioData)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al actualizar usuario');
    }

    return data;
  },

  /**
   * Elimina un usuario
   * @param {string} id - ID del usuario
   * @returns {Promise<object>}
   */
  delete: async (id) => {
    const response = await fetchWithAuth(`/usuarios/${id}`, {
      method: 'DELETE'
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.msg || 'Error al eliminar usuario');
    }

    return data;
  }
};


