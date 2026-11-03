import express from 'express';
import {
  getUser,
  getUserById,
  postUser,
  putUser,
  deleteUser,
} from '../controllers/user-controller.js';

const userRouter = express.Router();

// GET /api/v1/users - hakee kaikki käyttäjät
// POST /api/v1/users - lisää uuden käyttäjän
userRouter
  .route('/')
  .get(getUser)
  .post(postUser);

// GET /api/v1/users/:id - hakee yhden käyttäjän id:n perusteella
// PUT /api/v1/users/:id - päivittää käyttäjän tiedot
// DELETE /api/v1/users/:id - poistaa käyttäjän
userRouter
  .route('/:id')
  .get(getUserById)
  .put(putUser)
  .delete(deleteUser);

export default userRouter;
