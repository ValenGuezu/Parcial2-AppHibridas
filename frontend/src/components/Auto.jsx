const Auto = ({id, modelo, año, precio, color, marcaId}) => {
    
    return (
        <li className="tarea">
            <div className="descripcion">
                <p className="nombre">{marcaId?.nombre || 'Sin marca'} - {modelo} ({año})</p>
                <p className="timestamp">${precio.toLocaleString()} - {color}</p>
            </div>
        </li>
    )
}

export default Auto

