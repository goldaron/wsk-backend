import {
  addCat,
  findCatById,
  listAllCats,
  modifyCat,
  removeCat,
} from '../models/cat-model.js';

/**
 * Palauttaa kaikki kissat JSON-muodossa.
 * GET /api/v1/cats
 */
const getCat = async (req, res, next) => {
  try {
    const cats = await listAllCats();
    res.json(cats);
  } catch (error) {
    next(error);
  }
};

/**
 * Palauttaa yhden kissan ID:n perusteella tai välittää 404-virheen virheenkäsittelijälle.
 * GET /api/v1/cats/:id
 */
const getCatById = async (req, res, next) => {
  try {
    const cat = await findCatById(req.params.id);
    if (!cat) {
      const error = new Error('Cat not found');
      error.status = 404;
      return next(error);
    }
    res.json(cat);
  } catch (error) {
    next(error);
  }
};

/**
 * Lisää uuden kissan tietokantaan.
 * Vaatii ladatun tiedoston (req.file). Asettaa omistajaksi kirjautuneen käyttäjän ID:n.
 * POST /api/v1/cats
 */
const postCat = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error('Invalid or missing file');
      error.status = 400;
      return next(error);
    }

    const { cat_name, weight, birthdate } = req.body;
    const filename = req.file.filename;
    const owner =
      res.locals.user.role === 'admin' && req.body.owner
        ? Number(req.body.owner)
        : res.locals.user.user_id;

    const result = await addCat({
      cat_name,
      weight,
      owner,
      filename,
      birthdate,
    });

    if (!result || !result.cat_id) {
      const error = new Error('Failed to add cat');
      error.status = 400;
      return next(error);
    }

    res.status(201).json({ message: 'New cat added.', result });
  } catch (error) {
    next(error);
  }
};

/**
 * Päivittää kissan tiedot.
 * Vain kissan omistaja tai admin-käyttäjä saa päivittää tietoja.
 * PUT /api/v1/cats/:id
 */
const putCat = async (req, res, next) => {
  try {
    const cat = await findCatById(req.params.id);
    if (!cat) {
      const error = new Error('Cat not found');
      error.status = 404;
      return next(error);
    }

    if (
      res.locals.user.role !== 'admin' &&
      res.locals.user.user_id !== cat.owner
    ) {
      const error = new Error('Forbidden');
      error.status = 403;
      return next(error);
    }

    const allowedFields = ['cat_name', 'weight', 'birthdate'];
    if (res.locals.user.role === 'admin') {
      allowedFields.push('owner');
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

    const result = await modifyCat(
      updateData,
      req.params.id,
      res.locals.user.user_id,
      res.locals.user.role
    );

    if (!result) {
      const error = new Error('Cat not found or update failed');
      error.status = 404;
      return next(error);
    }

    res.json({ message: 'Cat item updated.', result });
  } catch (error) {
    next(error);
  }
};

/**
 * Poistaa kissan tietokannasta.
 * Vain kissan omistaja tai admin-käyttäjä saa poistaa kissan.
 * DELETE /api/v1/cats/:id
 */
const deleteCat = async (req, res, next) => {
  try {
    const cat = await findCatById(req.params.id);
    if (!cat) {
      const error = new Error('Cat not found');
      error.status = 404;
      return next(error);
    }

    if (
      res.locals.user.role !== 'admin' &&
      res.locals.user.user_id !== cat.owner
    ) {
      const error = new Error('Forbidden');
      error.status = 403;
      return next(error);
    }

    const result = await removeCat(
      req.params.id,
      res.locals.user.user_id,
      res.locals.user.role
    );

    if (!result) {
      const error = new Error('Cat not found or delete failed');
      error.status = 404;
      return next(error);
    }

    res.json({ message: 'Cat item deleted.', result });
  } catch (error) {
    next(error);
  }
};

export { getCat, getCatById, postCat, putCat, deleteCat };
