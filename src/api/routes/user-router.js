import express from 'express';
import { body, param } from 'express-validator';
import {
  deleteUser,
  getUser,
  getUserById,
  getUserCats,
  postUser,
  putUser,
} from '../controllers/user-controller.js';
import { authenticateToken } from '../../middlewares/authentication.js';
import { validationErrors } from '../../middlewares/error-handlers.js';

const userRouter = express.Router();

// GET /api/v1/users - hakee kaikki käyttäjät tietokannasta
// POST /api/v1/users - validoi syötteet ja lisää uuden käyttäjän (salasana tiivistetään)
userRouter
  .route('/')
  .get(getUser)
  .post(
    body('name').trim().isLength({ min: 1, max: 100 }).escape(),
    body('username').trim().isLength({ min: 3, max: 20 }).isAlphanumeric(),
    body('email').trim().isEmail().normalizeEmail(),
    body('password').trim().isLength({ min: 8 }),
    body('role').optional().trim().isIn(['user', 'admin']),
    validationErrors,
    postUser
  );

// GET /api/v1/users/:id/cats - hakee käyttäjän kaikki kissat
userRouter
  .route('/:id/cats')
  .get(param('id').isInt({ min: 1 }), validationErrors, getUserCats);

// GET /api/v1/users/:id - hakee yhden käyttäjän tiedot
// PUT /api/v1/users/:id - vaatii autentikoinnin; vain käyttäjä itse tai admin saa muokata
// DELETE /api/v1/users/:id - vaatii autentikoinnin; vain käyttäjä itse tai admin saa poistaa
userRouter
  .route('/:id')
  .get(param('id').isInt({ min: 1 }), validationErrors, getUserById)
  .put(
    authenticateToken,
    param('id').isInt({ min: 1 }),
    body('name').optional().trim().isLength({ min: 1, max: 100 }).escape(),
    body('username')
      .optional()
      .trim()
      .isLength({ min: 3, max: 20 })
      .isAlphanumeric(),
    body('email').optional().trim().isEmail().normalizeEmail(),
    body('password').optional().trim().isLength({ min: 8 }),
    body('role').optional().trim().isIn(['user', 'admin']),
    validationErrors,
    putUser
  )
  .delete(
    authenticateToken,
    param('id').isInt({ min: 1 }),
    validationErrors,
    deleteUser
  );

export default userRouter;
