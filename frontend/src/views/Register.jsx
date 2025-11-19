import { NavLink, useNavigate, Navigate } from "react-router-dom"
import { useState, useContext } from "react"
import { AuthContext } from "../context/AuthContext";
import { authService } from "../services/api";

const Register = () => {
    const navigate = useNavigate();
    const { user: currentUser, login } = useContext(AuthContext);
    
    // Declarar todos los hooks primero (regla de React)
    const [ user, setUser] = useState({
        name: '', 
        email: '', 
        password1: '',
        password2: '',
    });
    
    const [msg, setMsg] = useState(null);
    const [loading, setLoading] = useState(false);

    // Si ya está autenticado, redirigir a home (después de todos los hooks)
    if (currentUser) {
        return <Navigate to="/" replace />;
    }
    
    const onChange = ( event ) => {
        const { name, value} = event.target;
        setUser( {...user, [ name ] : value } );
        setMsg(null); // Limpiar mensaje al escribir
    }

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);

        // Validaciones en frontend
        if (!user.name.trim() || !user.email.trim() || !user.password1 || !user.password2) {
            setMsg('Todos los campos son requeridos');
            setLoading(false);
            return;
        }

        // Validar formato de email básico
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(user.email.trim())) {
            setMsg('Por favor ingresa un email válido');
            setLoading(false);
            return;
        }

        // Validar que las contraseñas coincidan
        if (user.password1 !== user.password2) {
            setMsg('Las contraseñas no coinciden');
            setLoading(false);
            return;
        }

        // Validar longitud mínima de contraseña
        if (user.password1.length < 6) {
            setMsg('La contraseña debe tener al menos 6 caracteres');
            setLoading(false);
            return;
        }

        // Normalizar datos antes de enviar
        const nombreNormalizado = user.name.trim();
        const emailNormalizado = user.email.trim().toLowerCase();
        const passwordNormalizado = user.password1.trim();

        try {
            const response = await authService.register({
                nombre: nombreNormalizado,
                email: emailNormalizado,
                password: passwordNormalizado
            });
            
            // Registro exitoso, hacer login automático
            const usuarioRegistrado = response.data;
            
            // Guardar token y usuario
            login(usuarioRegistrado, response.token);
            
            // Guardar token en localStorage
            if (response.token) {
                localStorage.setItem('token', response.token);
            }
            
            // Redirigir a home
            navigate('/', { replace: true });
        } catch (error) {
            setMsg(error.message || 'Error de conexión. Intenta nuevamente.');
            console.error('Error en registro:', error);
        } finally {
            setLoading(false);
        }
    }
    
    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2 className="auth-title">Crear Cuenta</h2>
                <p className="auth-subtitle">Regístrate para comenzar a gestionar agentes de Rainbow Six Siege</p>
                
                <form onSubmit={onSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="name">Nombre</label>
                        <input 
                            value={user.name} 
                            onChange={onChange} 
                            type="text" 
                            name="name"
                            id="name"
                            placeholder="Tu nombre completo"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input 
                            value={user.email} 
                            onChange={onChange} 
                            type="email" 
                            name="email"
                            id="email"
                            placeholder="tu@email.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password1">Contraseña</label>
                        <input 
                            value={user.password1} 
                            onChange={onChange} 
                            type="password" 
                            name="password1"
                            id="password1"
                            placeholder="••••••••"
                            required
                            minLength={6}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password2">Repetir Contraseña</label>
                        <input 
                            value={user.password2} 
                            onChange={onChange} 
                            type="password" 
                            name="password2"
                            id="password2"
                            placeholder="••••••••"
                            required
                            minLength={6}
                        />
                    </div>

                    {msg && (
                        <div className={msg.includes('exitoso') ? 'success-message' : 'error-message'}>
                            <i className={`fa-solid ${msg.includes('exitoso') ? 'fa-circle-check' : 'fa-circle-exclamation'}`}></i> {msg}
                        </div>
                    )}

                    <button type="submit" className="btn-auth" disabled={loading}>
                        {loading ? (
                            <>
                                <i className="fa-solid fa-spinner fa-spin"></i> Registrando...
                            </>
                        ) : (
                            <>
                                <i className="fa-solid fa-user-plus"></i> Registrarme
                            </>
                        )}
                    </button>

                    <div className="auth-footer">
                        <hr />
                        <p>
                            ¿Ya estás registrado?{' '}
                            <NavLink to='/login' className="auth-link">
                                Inicia Sesión
                            </NavLink>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Register
