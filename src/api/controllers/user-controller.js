import bcrypt from 'bcryptjs';
import {
  addUser,
  findCatsByUserId,
  findUserById,
  listAllUsers,
  modifyUser,
  removeUser,
} from '../models/user-model.js';

/**
 * Palauttaa kaikki käyttäjät tietokannasta JSON-muodossa.
 * GET /api/v1/users
 */
const getUser = async (req, res, next) => {
  try {
    const users = await listAllUsers();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

/**
 * Palauttaa yhden käyttäjän ID:n perusteella tai statuskoodin 404, jos käyttäjää ei löydy.
 * GET /api/v1/users/:id
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await findUserById(req.params.id);
    if (user) {
      res.json(user);
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Lisää uuden käyttäjän tietokantaan.
 * Tiivistää salasanan (bcrypt) ennen tietokantaan tallentamista.
 * POST /api/v1/users
 */
const postUser = async (req, res, next) => {
  try {
    if (req.body.password) {
      req.body.password = await bcrypt.hash(req.body.password, 10);
    }

    const result = await addUser(req.body);
    if (result && result.user_id) {
      res.status(201).json({ message: 'New user added.', result });
    } else {
      res.sendStatus(400);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Päivittää käyttäjän tiedot tietokantaan.
 * Vain käyttäjä itse tai admin-roolin omaava käyttäjä saa päivittää tiedot.
 * PUT /api/v1/users/:id
 */
const putUser = async (req, res, next) => {
  try {
    // Autorisointitarkistus
    if (
      res.locals.user.role !== 'admin' &&
      res.locals.user.user_id !== Number(req.params.id)
    ) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updateData = { ...req.body };
    delete updateData.user_id;
    if (res.locals.user.role !== 'admin') {
      delete updateData.role;
    }

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    const result = await modifyUser(updateData, req.params.id);
    if (result) {
      res.json({ message: 'User item updated.', result });
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Poistaa käyttäjän ja tämän kissat transaktiolla.
 * Vain käyttäjä itse tai admin-roolin omaava käyttäjä saa poistaa tilin.
 * DELETE /api/v1/users/:id
 */
const deleteUser = async (req, res, next) => {
  try {
    // Autorisointitarkistus
    if (
      res.locals.user.role !== 'admin' &&
      res.locals.user.user_id !== Number(req.params.id)
    ) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const result = await removeUser(req.params.id);
    if (result) {
      res.json({ message: 'User item deleted.', result });
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Hakee tietyn käyttäjän omistamat kissat.
 * GET /api/v1/users/:id/cats
 */
const getUserCats = async (req, res, next) => {
  try {
    const cats = await findCatsByUserId(req.params.id);
    res.json(cats);
  } catch (error) {
    next(error);
  }
};

export {
  getUser,
  getUserById,
  postUser,
  putUser,
  deleteUser,
  getUserCats,
};
