const Filtros = ({ filtros, setFiltros, roles, onFiltrar }) => {
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFiltrar();
  };

  const limpiarFiltros = () => {
    setFiltros({
      nombre: '',
      pais: '',
      rol: ''
    });
    onFiltrar();
  };

  return (
    <form onSubmit={handleSubmit} className="filtros-form">
      <div className="filtros-container">
        <input
          type="text"
          name="nombre"
          placeholder="Buscar por nombre..."
          value={filtros.nombre}
          onChange={handleChange}
          className="filtro-input"
        />
        <input
          type="text"
          name="pais"
          placeholder="Buscar por país..."
          value={filtros.pais}
          onChange={handleChange}
          className="filtro-input"
        />
        <select
          name="rol"
          value={filtros.rol}
          onChange={handleChange}
          className="filtro-select"
        >
          <option value="">Todos los roles</option>
          {roles.map((rol) => (
            <option key={rol._id} value={rol.nombre}>
              {rol.nombre}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-filtrar">
          <i className="fa-solid fa-magnifying-glass"></i> Filtrar
        </button>
        <button type="button" onClick={limpiarFiltros} className="btn-limpiar">
          <i className="fa-solid fa-xmark"></i> Limpiar
        </button>
      </div>
    </form>
  );
};

export default Filtros;

