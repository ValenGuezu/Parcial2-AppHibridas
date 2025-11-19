import jwt from 'jsonwebtoken';
import Usuario from '../models/Usuario.js';

export const authMiddleware = async (req, res, next) => {
  try {
  
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ 
        msg: 'Token no proporcionado. Debe incluir el header Authorization.' 
      });
    }

    // Separar "Bearer" del token
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        msg: 'Formato de token inválido. Use: Bearer <token>' 
      });
    }

    // Verificar y decodificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Buscar el usuario en la base de datos
    const usuario = await Usuario.findById(decoded.userId).select('-password');

    if (!usuario) {
      return res.status(401).json({ 
        msg: 'Usuario no encontrado. Token inválido.' 
      });
    }

    // Agregar el usuario al objeto req para uso en los controladores
    req.user = usuario;
    
    // Continuar con el siguiente middleware o controlador
    next();
  } catch (error) {
    // Manejar diferentes tipos de errores de JWT
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        msg: 'Token inválido.' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        msg: 'Token expirado. Por favor, inicia sesión nuevamente.' 
      });
    }

    // Error del servidor
    console.error('Error en authMiddleware:', error);
    return res.status(500).json({ 
      msg: 'Error al verificar el token.' 
    });
  }
};

