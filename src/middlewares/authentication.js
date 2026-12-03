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
    return res.status(401).json({ message: 'Authentication token required' });
  }

  try {
    const verifiedUser = jwt.verify(token, process.env.JWT_SECRET);
    res.locals.user = verifiedUser;
    next();
  } catch {
    return res.status(403).json({ message: 'invalid token' });
  }
};

export { authenticateToken };
