import { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { agenteService, rolService } from '../services/api';
import Loading from '../components/Loading';
import './Admin.css';

const Admin = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const isEditMode = !!editId;
  const fileInputRef = useRef(null);
  
  const [nombre, setNombre] = useState('');
  const [pais, setPais] = useState('');
  const [biografia, setBiografia] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [previewImage, setPreviewImage] = useState(null);
  const [rolId, setRolId] = useState('');
  const [roles, setRoles] = useState([]);
  const [agentes, setAgentes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingAgentes, setLoadingAgentes] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    // Verificar autenticación
    if (!user || !token) {
      navigate('/login');
      return;
    }
    
    // Cargar roles y agentes
    loadRoles();
    loadAgentes();
    
    // Si estamos en modo edición, cargar los datos del agente
    if (isEditMode && editId) {
      loadAgenteData(editId);
    }
  }, [user, token, navigate, isEditMode, editId]);

  const loadRoles = async () => {
    try {
      const data = await rolService.getAll();
      setRoles(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar roles:', error);
      setRoles([]);
    }
  };

  const loadAgentes = async () => {
    setLoadingAgentes(true);
    try {
      const data = await agenteService.getAll();
      setAgentes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar agentes:', error);
      setAgentes([]);
      setMsg('❌ Error al cargar la lista de agentes: ' + error.message);
    } finally {
      setLoadingAgentes(false);
    }
  };

  const loadAgenteData = async (id) => {
    setLoadingData(true);
    try {
      const agente = await agenteService.getById(id);
      setNombre(agente.nombre || '');
      setPais(agente.pais || '');
      setBiografia(agente.biografia || '');
      setFotoUrl(agente.fotoUrl || '');
      setPreviewImage(agente.fotoUrl || null);
      setRolId(agente.rol?._id || agente.rol || '');
    } catch (error) {
      console.error('Error al cargar agente:', error);
      setMsg('❌ Error al cargar los datos del agente: ' + error.message);
      // Redirigir a admin sin parámetros después de 2 segundos
      setTimeout(() => {
        navigate('/admin');
      }, 2000);
    } finally {
      setLoadingData(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tipo de archivo
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setMsg('❌ Tipo de archivo no válido. Solo se permiten imágenes (JPEG, PNG, GIF, WEBP)');
        return;
      }

      // Validar tamaño (1.5MB máximo para base64 - más pequeño porque base64 aumenta el tamaño ~33%)
      if (file.size > 1.5 * 1024 * 1024) {
        setMsg('❌ El archivo es demasiado grande. Tamaño máximo: 1.5MB (las imágenes se comprimen automáticamente)');
        return;
      }

      setMsg(null);

      // Comprimir y convertir imagen a base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          // Crear canvas para redimensionar y comprimir
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 600;  // Reducido de 800
          const MAX_HEIGHT = 900; // Reducido de 1200
          
          let width = img.width;
          let height = img.height;
          
          // Redimensionar si es necesario manteniendo la proporción
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          // Convertir a base64 con mayor compresión (0.7 = 70% de calidad para reducir tamaño)
          const base64String = canvas.toDataURL('image/jpeg', 0.7);
          
          // Verificar que el base64 no sea demasiado grande (máx ~500KB en base64 = ~375KB original)
          if (base64String.length > 500000) {
            setMsg('❌ La imagen comprimida sigue siendo demasiado grande. Por favor, usa una imagen más pequeña.');
            return;
          }
          
          console.log('📸 Imagen comprimida:', {
            tamañoOriginal: file.size,
            tamañoBase64: base64String.length,
            dimensiones: `${width}x${height}`
          });
          
          setFotoUrl(base64String);
          setPreviewImage(base64String);
        };
        img.onerror = () => {
          setMsg('❌ Error al procesar la imagen. Por favor, intenta con otra imagen.');
        };
        img.src = reader.result;
      };
      reader.onerror = () => {
        setMsg('❌ Error al leer el archivo. Por favor, intenta con otra imagen.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setPreviewImage(null);
    setFotoUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    
    // Validaciones
    if (!nombre.trim()) {
      setMsg('El nombre del agente es requerido');
      setLoading(false);
      return;
    }
    if (!rolId) {
      setMsg('Debes seleccionar un rol');
      setLoading(false);
      return;
    }

    try {
      const agenteData = {
        nombre: nombre.trim(),
        pais: pais.trim() || undefined,
        biografia: biografia.trim() || undefined,
        fotoUrl: fotoUrl || undefined, // La imagen ya está en base64
        rol: rolId
      };

      if (isEditMode && editId) {
        // Modo edición
        await agenteService.update(editId, agenteData);
        setMsg('✅ Agente actualizado exitosamente');
        
        // Recargar lista de agentes
        loadAgentes();
        
        // Redirigir al detalle del agente después de 1.5 segundos
        setTimeout(() => {
          navigate(`/agentes/${editId}`);
        }, 1500);
      } else {
        // Modo creación
        await agenteService.create(agenteData);
        setMsg('✅ Agente creado exitosamente');
        
        // Recargar lista de agentes
        loadAgentes();
        
        // Limpiar formulario
        setNombre('');
        setPais('');
        setBiografia('');
        setFotoUrl('');
        setPreviewImage(null);
        setRolId('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        
        // Redirigir a home después de 1.5 segundos
        setTimeout(() => {
          navigate('/');
        }, 1500);
      }
    } catch (error) {
      console.error(`Error al ${isEditMode ? 'actualizar' : 'crear'} agente:`, error);
      setMsg(`❌ Error al ${isEditMode ? 'actualizar' : 'crear'} el agente: ` + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isEditMode && editId) {
      // Si estamos editando, volver al detalle del agente
      navigate(`/agentes/${editId}`);
    } else {
      // Si estamos creando, volver al inicio
      navigate('/');
    }
  };

  const handleDeleteAgente = async (id, nombre) => {
    const confirmar = window.confirm(`¿Estás seguro de que deseas eliminar al agente "${nombre}"?\n\nEsta acción no se puede deshacer.`);
    
    if (!confirmar) {
      return;
    }

    setLoading(true);
    try {
      await agenteService.delete(id);
      setMsg(`✅ Agente "${nombre}" eliminado exitosamente`);
      
      // Recargar lista de agentes
      await loadAgentes();
      
      // Limpiar mensaje después de 3 segundos
      setTimeout(() => {
        setMsg(null);
      }, 3000);
    } catch (error) {
      console.error('Error al eliminar agente:', error);
      setMsg(`❌ Error al eliminar el agente: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container admin-container">
      {(loading || loadingData) && <Loading />}
      
      <div className="admin-header">
        <h1 className="admin-title">
          <i className="fa-solid fa-shield-halved"></i> Panel de Administración
        </h1>
        <p className="admin-subtitle">
          {isEditMode ? 'Editar Agente de Rainbow Six Siege' : 'Gestiona los agentes de Rainbow Six Siege'}
        </p>
      </div>

      <div className="seccion-formulario">
        <h2 className="titulo-seccion">
          {isEditMode ? 'Editar Agente' : 'Agregar Nuevo Agente'}
        </h2>
        
        {msg && (
          <div className={`admin-message ${msg.includes('✅') ? 'success' : 'error'}`}>
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-auto">
          <select
            onChange={e => setRolId(e.target.value)}
            value={rolId}
            name="rol"
            placeholder="Rol"
            required
          >
            <option value="">Seleccione un rol</option>
            {roles.map((rol) => (
              <option key={rol._id} value={rol._id}>
                {rol.nombre}
              </option>
            ))}
          </select>
          
          <input
            onChange={e => setNombre(e.target.value)}
            value={nombre}
            type="text"
            name="nombre"
            placeholder="Nombre del Agente"
            required
            minLength={2}
          />
          
          <input
            onChange={e => setPais(e.target.value)}
            value={pais}
            type="text"
            name="pais"
            placeholder="País de origen"
          />
          
          <div className="image-upload-container">
            <label className="image-upload-label">
              <i className="fa-solid fa-image"></i> {previewImage ? 'Cambiar Imagen' : 'Seleccionar Imagen'}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>
            {previewImage && (
              <div className="image-preview">
                <img src={previewImage} alt="Preview" />
                <button
                  type="button"
                  className="btn-remove-image"
                  onClick={handleRemoveImage}
                >
                  <i className="fa-solid fa-times"></i>
                </button>
              </div>
            )}
            {!previewImage && (
              <p className="image-upload-hint">
                Selecciona una imagen (JPEG, PNG, GIF, WEBP - Máx. 5MB)
              </p>
            )}
          </div>
          
          <textarea
            onChange={e => setBiografia(e.target.value)}
            value={biografia}
            name="biografia"
            placeholder="Biografía del agente"
            rows="4"
          />
          
          <div className="form-buttons">
            <button type="submit" className="btn-crear" disabled={loading || loadingData}>
              <i className={isEditMode ? "fa-solid fa-save" : "fa-solid fa-plus"}></i> 
              {loading ? (isEditMode ? 'Actualizando...' : 'Creando...') : (isEditMode ? 'Actualizar Agente' : 'Crear Agente')}
            </button>
            <button 
              type="button" 
              className="btn-cancelar" 
              onClick={handleCancel}
              disabled={loading || loadingData}
            >
              <i className="fa-solid fa-times"></i> Cancelar
            </button>
          </div>
        </form>
      </div>

      <div className="seccion-lista-agentes">
        <h2 className="titulo-seccion">
          Lista de Agentes <span className="badge-count">{agentes.length}</span>
        </h2>
        
        {loadingAgentes ? (
          <div className="loading-agentes">
            <Loading />
          </div>
        ) : agentes.length > 0 ? (
          <div className="agentes-lista">
            {agentes.map((agente) => (
              <div key={agente._id} className="agente-item-admin">
                <div className="agente-item-image">
                  <img 
                    src={agente.fotoUrl || 'https://via.placeholder.com/100x150/1a1a1a/ffffff?text=Agente'} 
                    alt={agente.nombre}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/100x150/1a1a1a/ffffff?text=Agente';
                    }}
                  />
                </div>
                <div className="agente-item-info">
                  <h3>{agente.nombre}</h3>
                  <p className="agente-item-pais">{agente.pais || 'País no especificado'}</p>
                  <span className={`badge-rol ${agente.rol?.nombre?.toLowerCase()}`}>
                    {agente.rol?.nombre || 'Sin rol'}
                  </span>
                </div>
                <div className="agente-item-actions">
                  <button
                    className="btn-editar-item"
                    onClick={() => navigate(`/admin?edit=${agente._id}`)}
                    title="Editar agente"
                  >
                    <i className="fa-solid fa-edit"></i>
                  </button>
                  <button
                    className="btn-eliminar-item"
                    onClick={() => handleDeleteAgente(agente._id, agente.nombre)}
                    title="Eliminar agente"
                    disabled={loading}
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="sin-agentes">
            <p>No hay agentes registrados aún.</p>
          </div>
        )}
      </div>

      

      <div className="admin-actions">
        <button 
          className="btn-volver-home"
          onClick={() => navigate('/')}
        >
          <i className="fa-solid fa-home"></i> Volver al Inicio
        </button>
      </div>
    </main>
  );
};

export default Admin;

