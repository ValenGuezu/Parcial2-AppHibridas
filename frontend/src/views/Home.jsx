import Agentes from "../components/Agentes"
import Agente from "../components/Agente"
import Loading from "../components/Loading"
import Filtros from "../components/Filtros"
import { AuthContext } from "../context/AuthContext"
import { agenteService, rolService } from "../services/api"
import { useState, useEffect, useContext } from 'react'
import { useNavigate } from 'react-router-dom'


const Home = () => {

  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [ agentes, setAgentes] = useState([]);
  const [ roles, setRoles] = useState([]);
  const [ loading, setLoading ] = useState( true );
  const [ filtros, setFiltros] = useState({
    nombre: '',
    pais: '',
    rol: ''
  });

  useEffect( () =>  {
    // Verificar que el usuario esté autenticado antes de cargar datos
    if (!user || !token) {
      console.warn('⚠️ Usuario no autenticado. Redirigiendo al login...');
      navigate('/login');
      return;
    }
    
    getRoles();
    getAgentes();
  }, [user, token, navigate] );

  const getRoles = async () => {
    try {
      console.log('🔍 Cargando roles desde el Backend...');
      const data = await rolService.getAll();
      console.log('✅ Roles recibidos del Backend:', data);
      
      // Verificar que sea un array
      if (Array.isArray(data)) {
        setRoles(data);
        console.log(`✅ ${data.length} roles cargados correctamente`);
      } else {
        console.warn('⚠️ Los roles no son un array:', data);
        setRoles([]);
      }
    } catch (error) {
      console.error('❌ Error al cargar los roles:', error);
      console.error('Detalles del error:', error.message);
      
      // Si el error es de token inválido, no mostrar alert (ya se redirige)
      if (error.message.includes('Token inválido') || error.message.includes('401')) {
        console.warn('⚠️ Token inválido. Serás redirigido al login...');
        return; // El servicio API ya maneja la redirección
      }
      
      setRoles([]);
      // Solo mostrar alert si no es un error de autenticación
      if (!error.message.includes('Token') && !error.message.includes('401')) {
        alert('Error al cargar los roles. Verifica la consola para más detalles.');
      }
    }
  }

  const getAgentes = async (filtrosAplicados = null) => {
    try {
      setLoading(true);
      const filtrosUsar = filtrosAplicados || filtros;
      
      // Construir objeto de filtros para la API
      const filtrosAPI = {};
      if (filtrosUsar.nombre) filtrosAPI.nombre = filtrosUsar.nombre;
      if (filtrosUsar.rol) filtrosAPI.rol = filtrosUsar.rol;
      
      const data = await agenteService.getAll(filtrosAPI);
      
      // Filtrar por país en el cliente (si el backend no lo soporta)
      let agentesFiltrados = Array.isArray(data) ? data : [];
      if (filtrosUsar.pais) {
        agentesFiltrados = agentesFiltrados.filter(agente => 
          agente.pais?.toLowerCase().includes(filtrosUsar.pais.toLowerCase())
        );
      }
      
      setAgentes( agentesFiltrados );
      setLoading(false);
      
    } catch (error) {
      console.error('Error al cargar los agentes:', error);
      
      // Si el error es de token inválido, no hacer nada (ya se redirige)
      if (error.message.includes('Token inválido') || error.message.includes('401')) {
        console.warn('⚠️ Token inválido. Serás redirigido al login...');
        setLoading(false);
        return; // El servicio API ya maneja la redirección
      }
      
      setAgentes([]);
      setLoading(false);
    }
  }

  const handleFiltrar = () => {
    getAgentes(filtros);
  }


    return (
        <main className='container'>

        { loading ? <Loading /> : <></> }
        
        <div className="seccion-filtros">
          <h2 className="titulo-seccion">Filtros de Búsqueda</h2>
          <Filtros 
            filtros={filtros} 
            setFiltros={setFiltros} 
            roles={roles}
            onFiltrar={handleFiltrar}
          />
        </div>

        <div className="seccion-autos">
          <h2 className="titulo-seccion">Agentes de Rainbow Six Siege <span className="badge"> { agentes.length }</span></h2>
          {agentes.length > 0 ? (
            <Agentes>
              {
                agentes.map( ( item) => (
                  <Agente 
                    key={item._id} 
                    id={item._id} 
                    nombre={item.nombre} 
                    pais={item.pais} 
                    biografia={item.biografia} 
                    rol={item.rol}
                    fotoUrl={item.fotoUrl}
                  />
                ))
              }
            </Agentes>
          ) : (
            <div className="sin-autos">
              <p>No se encontraron agentes con los filtros aplicados</p>
            </div>
          )}
        </div>

      </main>
    )
}

export default Home
