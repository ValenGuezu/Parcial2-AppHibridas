import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { agenteService } from '../services/api';
import Loading from '../components/Loading';
import './AgentDetail.css';

const AgentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [agente, setAgente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAgente = async () => {
      try {
        setLoading(true);
        const data = await agenteService.getById(id);
        setAgente(data);
        setError(null);
      } catch (err) {
        console.error('Error al cargar agente:', err);
        setError(err.message || 'Error al cargar el agente');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAgente();
    }
  }, [id]);

  if (loading) {
    return <Loading />;
  }

  if (error || !agente) {
    return (
      <main className="container agent-detail-container">
        <div className="error-message">
          <h2>❌ Error</h2>
          <p>{error || 'Agente no encontrado'}</p>
          <Link to="/" className="btn-volver">
            <i className="fa-solid fa-arrow-left"></i> Volver al Inicio
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container agent-detail-container">
      <Link to="/" className="btn-volver">
        <i className="fa-solid fa-arrow-left"></i> Volver
      </Link>

      <div className="agent-detail-card">
        <div className="agent-detail-image">
          <img 
            src={agente.fotoUrl || 'https://via.placeholder.com/400x600/1a1a1a/ffffff?text=Agente+R6S'} 
            alt={agente.nombre}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400x600/1a1a1a/ffffff?text=Agente+R6S';
            }}
          />
        </div>

        <div className="agent-detail-info">
          <div className="agent-detail-header">
            <h1 className="agent-detail-name">{agente.nombre}</h1>
            <span className={`badge-rol ${agente.rol?.nombre?.toLowerCase()}`}>
              {agente.rol?.nombre || 'Sin rol'}
            </span>
          </div>

          <div className="agent-detail-section">
            <h3>
              <i className="fa-solid fa-globe"></i> País de Origen
            </h3>
            <p>{agente.pais || 'No especificado'}</p>
          </div>

          {agente.biografia && (
            <div className="agent-detail-section">
              <h3>
                <i className="fa-solid fa-book"></i> Biografía
              </h3>
              <p className="agent-biography">{agente.biografia}</p>
            </div>
          )}

          <div className="agent-detail-actions">
            <button 
              className="btn-editar"
              onClick={() => navigate(`/admin?edit=${agente._id}`)}
            >
              <i className="fa-solid fa-edit"></i> Editar Agente
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AgentDetail;

