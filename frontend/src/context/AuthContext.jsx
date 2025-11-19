import { useState, useEffect, createContext } from "react";
// Creamos el contexto
const AuthContext = createContext(); 
// Definimos el Provider del contexto
const AuthProvider = ( { children }) =>{
    const [ user, setUser] = useState(null);
    const [ token, setToken] = useState(null);
    
    // Cargar usuario del localStorage al iniciar
    useEffect( () => {
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');
        if( storedUser ){
            try {
                setUser(JSON.parse(storedUser));
                if( storedToken ){
                    setToken(storedToken);
                }
            } catch (error) {
                console.error('Error al cargar usuario', error);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
            }
        }
    }, [])

    const login = (userData, tokenData = null) => {
        console.log('Login desde el Context', userData);
        setUser(userData);
        setToken(tokenData);
        localStorage.setItem('user', JSON.stringify(userData));
        if (tokenData) {
            localStorage.setItem('token', tokenData);
        } else {
            // Si no hay token, asegurarse de que no haya un token viejo
            localStorage.removeItem('token');
        }
    }

    const logout = () =>{
        console.log('logout desde el context');
        setToken(null);
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('jwt');
    }

    return (
        <AuthContext.Provider value={ { user, token, login, logout } }>
            { children }
        </AuthContext.Provider>
    )
}


export { AuthProvider, AuthContext }

