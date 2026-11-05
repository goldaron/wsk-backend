import express from 'express';
import {
  deleteUser,
  getUser,
  getUserById,
  getUserCats,
  postUser,
  putUser,
} from '../controllers/user-controller.js';

const userRouter = express.Router();

// GET /api/v1/users - hakee kaikki käyttäjät tietokannasta
// POST /api/v1/users - lisää uuden käyttäjän tietokantaan
userRouter
  .route('/')
  .get(getUser)
  .post(postUser);

// GET /api/v1/users/:id/cats - hakee käyttäjän kaikki kissat
userRouter
  .route('/:id/cats')
  .get(getUserCats);

// GET /api/v1/users/:id - hakee yhden käyttäjän id:n perusteella tietokannasta
// PUT /api/v1/users/:id - päivittää käyttäjän tiedot tietokantaan
// DELETE /api/v1/users/:id - poistaa käyttäjän ja hänen kissansa transaktiolla
userRouter
  .route('/:id')
  .get(getUserById)
  .put(putUser)
  .delete(deleteUser);

export default userRouter;
