import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { findUserByUsername } from '../models/user-model.js';
import 'dotenv/config';

/**
 * Käsittelee kirjautumisen.
 * Tarkistaa käyttäjätunnuksen ja salasanan tiivisteen (bcrypt).
 * Palauttaa onnistuessa JWT-tokenin ja käyttäjätiedot ilman salasanaa.
 * POST /api/v1/auth/login
 */
const postLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      const error = new Error('Username and password required');
      error.status = 400;
      return next(error);
    }

    const user = await findUserByUsername(username);
    if (!user) {
      const error = new Error('Invalid username or password');
      error.status = 401;
      return next(error);
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      const error = new Error('Invalid username or password');
      error.status = 401;
      return next(error);
    }

    const userWithNoPassword = {
      user_id: user.user_id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(userWithNoPassword, process.env.JWT_SECRET, {
      expiresIn: '24h',
    });

    res.json({
      message: 'Logged in successfully',
      user: userWithNoPassword,
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Palauttaa sisäänkirjautuneen käyttäjän omat tiedot tokenin perusteella.
 * GET /api/v1/auth/me
 */
const getMe = async (req, res, next) => {
  if (res.locals.user) {
    res.json({ message: 'token ok', user: res.locals.user });
  } else {
    const error = new Error('Unauthorized');
    error.status = 401;
    next(error);
  }
};

export { postLogin, getMe };
