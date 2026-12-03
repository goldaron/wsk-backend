import jwt from 'jsonwebtoken';
import 'dotenv/config';

/**
 * Middleware JWT-tokenin todentamiseen pyynnön Authorization-otsakkeesta.
 * Odotettu muoto: "Bearer <token>"
 * Jos token on kelvollinen, purettu käyttäjäobjekti tallennetaan res.locals.user -olioon.
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    const error = new Error('Authentication token required');
    error.status = 401;
    return next(error);
  }

  try {
    const verifiedUser = jwt.verify(token, process.env.JWT_SECRET);
    res.locals.user = verifiedUser;
    next();
  } catch {
    const error = new Error('Invalid token');
    error.status = 403;
    return next(error);
  }
};

export { authenticateToken };
