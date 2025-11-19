import { useNavigate } from 'react-router-dom';

const Agente = ({id, nombre, pais, biografia, rol, fotoUrl}) => {
    const navigate = useNavigate();
    
    const handleClick = () => {
        navigate(`/agentes/${id}`);
    };
    
    return (
        <li className="tarea agent-card" onClick={handleClick}>
            <div className="agent-card-image">
                <img 
                    src={fotoUrl || 'https://via.placeholder.com/200x300/1a1a1a/ffffff?text=Agente'} 
                    alt={nombre}
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/200x300/1a1a1a/ffffff?text=Agente';
                    }}
                />
            </div>
            <div className="descripcion">
                <p className="nombre">
                    <strong>{nombre}</strong> - {pais || 'País no especificado'}
                </p>
                <p className="timestamp">
                    <span className={`badge-rol ${rol?.nombre?.toLowerCase()}`}>
                        {rol?.nombre || 'Sin rol'}
                    </span>
                    {biografia && ` - ${biografia.substring(0, 50)}${biografia.length > 50 ? '...' : ''}`}
                </p>
            </div>
        </li>
    )
}

export default Agente

