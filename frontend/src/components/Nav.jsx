import { NavLink, useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";

const Nav = ({usuario, children}) => {
    const navigate = useNavigate();
    const { user, logout } = useContext( AuthContext);
    
    const handleLogout = () => {
        const salir = confirm('¿Seguro que deseas salir?');
        if (salir) {
            logout();
            navigate('/login');
        }
    }

    return (
        <nav>
            <h1>Rainbow Six Siege - Wiki</h1>
            <ul className='menu'>
                <li> <NavLink to='/' end>Inicio</NavLink></li>
                <li> <NavLink to='/admin'>Administración</NavLink></li>
            </ul>
            <div className="user-info">
                <p>{ user?.nombre || user?.name || 'Usuario' }</p>
                <div className="user-image"></div>
                <button onClick={handleLogout}>Cerrar Sesión</button>
            </div>
        </nav>
    )
}

export default Nav