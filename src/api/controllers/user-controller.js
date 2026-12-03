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
 * Palauttaa yhden käyttäjän ID:n perusteella tai välittää 404-virheen.
 * GET /api/v1/users/:id
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await findUserById(req.params.id);
    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      return next(error);
    }
    res.json(user);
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
    const { name, username, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await addUser({
      name,
      username,
      email,
      password: hashedPassword,
      role: role || 'user',
    });

    if (!result || !result.user_id) {
      const error = new Error('Failed to add user');
      error.status = 400;
      return next(error);
    }

    res.status(201).json({ message: 'New user added.', result });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      error.status = 409;
      error.message = 'Username or email already exists';
    }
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
    if (
      res.locals.user.role !== 'admin' &&
      res.locals.user.user_id !== Number(req.params.id)
    ) {
      const error = new Error('Forbidden');
      error.status = 403;
      return next(error);
    }

    const allowedFields = ['name', 'username', 'email', 'password'];
    if (res.locals.user.role === 'admin') {
      allowedFields.push('role');
    }

    const updateData = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      const error = new Error('No valid fields provided for update');
      error.status = 400;
      return next(error);
    }

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    const result = await modifyUser(updateData, req.params.id);
    if (!result) {
      const error = new Error('User not found');
      error.status = 404;
      return next(error);
    }

    res.json({ message: 'User item updated.', result });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      error.status = 409;
      error.message = 'Username or email already exists';
    }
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
    if (
      res.locals.user.role !== 'admin' &&
      res.locals.user.user_id !== Number(req.params.id)
    ) {
      const error = new Error('Forbidden');
      error.status = 403;
      return next(error);
    }

    const result = await removeUser(req.params.id);
    if (!result) {
      const error = new Error('User not found');
      error.status = 404;
      return next(error);
    }

    res.json({ message: 'User item deleted.', result });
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
