import express from 'express';
import {
  deleteUser,
  getUser,
  getUserById,
  getUserCats,
  postUser,
  putUser,
} from '../controllers/user-controller.js';
import { authenticateToken } from '../../middlewares/authentication.js';

const userRouter = express.Router();

// GET /api/v1/users - hakee kaikki käyttäjät tietokannasta
// POST /api/v1/users - lisää uuden käyttäjän (salasana tiivistetään)
userRouter
  .route('/')
  .get(getUser)
  .post(postUser);

// GET /api/v1/users/:id/cats - hakee käyttäjän kaikki kissat
userRouter
  .route('/:id/cats')
  .get(getUserCats);

// GET /api/v1/users/:id - hakee yhden käyttäjän tiedot
// PUT /api/v1/users/:id - vaatii autentikoinnin; vain käyttäjä itse tai admin saa muokata
// DELETE /api/v1/users/:id - vaatii autentikoinnin; vain käyttäjä itse tai admin saa poistaa
userRouter
  .route('/:id')
  .get(getUserById)
  .put(authenticateToken, putUser)
  .delete(authenticateToken, deleteUser);

export default userRouter;
