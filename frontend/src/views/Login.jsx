import { NavLink, useNavigate, Navigate } from "react-router-dom"
import { useRef, useState, useContext } from 'react'
import { AuthContext } from "../context/AuthContext";
import { authService } from "../services/api";

const Login = () => {
    const navigate = useNavigate();
    const { login, user } = useContext(AuthContext);
    
    // Declarar todos los hooks primero (regla de React)
    const emailRef = useRef();
    const passwordRef = useRef();
    const [msg, setMsg] = useState(null);
    const [loading, setLoading] = useState(false);

    // Si ya está autenticado, redirigir a home (después de todos los hooks)
    if (user) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);
        
        // Normalizar email y password (trim para eliminar espacios)
        const emailNormalizado = emailRef.current.value.trim().toLowerCase();
        const passwordNormalizado = passwordRef.current.value.trim();
        
        // Validación básica en frontend
        if (!emailNormalizado || !passwordNormalizado) {
            setMsg('Por favor completa todos los campos');
            setLoading(false);
            return;
        }

        try {
            const response = await authService.login({
                email: emailNormalizado,
                password: passwordNormalizado
            });
            
            // Login exitoso - guardar token y usuario
            login(response.data, response.token);
            
            // Guardar token en localStorage (también se guarda en AuthContext)
            if (response.token) {
                localStorage.setItem('token', response.token);
            }
            
            navigate('/');
        } catch (error) {
            setMsg(error.message || 'Error de conexión. Intenta nuevamente.');
            console.error('Error en login:', error);
        } finally {
            setLoading(false);
        }
    } 
    
    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2 className="auth-title">Iniciar Sesión</h2>
                <p className="auth-subtitle">Ingresa tus credenciales para continuar</p>
                
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input 
                            ref={emailRef} 
                            type="email" 
                            id="email"
                            placeholder="tu@email.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Contraseña</label>
                        <input 
                            ref={passwordRef} 
                            type="password" 
                            id="password"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    {msg && (
                        <div className="error-message">
                            <i className="fa-solid fa-circle-exclamation"></i> {msg}
                        </div>
                    )}

                    <button type="submit" className="btn-auth" disabled={loading}>
                        {loading ? (
                            <>
                                <i className="fa-solid fa-spinner fa-spin"></i> Cargando...
                            </>
                        ) : (
                            <>
                                <i className="fa-solid fa-right-to-bracket"></i> Ingresar
                            </>
                        )}
                    </button>

                    <div className="auth-footer">
                        <hr />
                        <p>
                            ¿No estás registrado?{' '}
                            <NavLink to='/register' className="auth-link">
                                Crea una cuenta
                            </NavLink>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Login
