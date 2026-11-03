import { addUser, findUserById, listAllUsers } from '../models/user-model.js';

/**
 * Palauttaa kaikki käyttäjät JSON-muodossa.
 * GET /api/v1/users
 */
const getUser = (req, res) => {
  res.json(listAllUsers());
};

/**
 * Palauttaa yhden käyttäjän ID:n perusteella tai statuskoodin 404, jos käyttäjää ei löydy.
 * GET /api/v1/users/:id
 */
const getUserById = (req, res) => {
  const user = findUserById(req.params.id);
  if (user) {
    res.json(user);
  } else {
    res.sendStatus(404);
  }
};

/**
 * Lisää uuden käyttäjän mock-tietokantaan.
 * POST /api/v1/users
 */
const postUser = (req, res) => {
  const result = addUser(req.body);
  if (result.user_id) {
    res.status(201).json({ message: 'New user added.', result });
  } else {
    res.sendStatus(400);
  }
};

/**
 * Päivittää käyttäjän tiedot.
 * Tehtävänanto: Palauttaa kovakoodatun JSON-vastauksen { message: 'User item updated.' }
 * PUT /api/v1/users/:id
 */
const putUser = (req, res) => {
  res.json({ message: 'User item updated.' });
};

/**
 * Poistaa käyttäjän.
 * Tehtävänanto: Palauttaa kovakoodatun JSON-vastauksen { message: 'User item deleted.' }
 * DELETE /api/v1/users/:id
 */
const deleteUser = (req, res) => {
  res.json({ message: 'User item deleted.' });
};

export { getUser, getUserById, postUser, putUser, deleteUser };
