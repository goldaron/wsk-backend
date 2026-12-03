import express from 'express';
import { body } from 'express-validator';
import { getMe, postLogin } from '../controllers/auth-controller.js';
import { authenticateToken } from '../../middlewares/authentication.js';
import { validationErrors } from '../../middlewares/error-handlers.js';

const authRouter = express.Router();

// POST /api/v1/auth/login - käyttäjän kirjautuminen
authRouter
  .route('/login')
  .post(
    body('username').trim().notEmpty(),
    body('password').notEmpty(),
    validationErrors,
    postLogin
  );

// GET /api/v1/auth/me - palauttaa kirjautuneen käyttäjän tiedot tokenin avulla
authRouter.route('/me').get(authenticateToken, getMe);

export default authRouter;
