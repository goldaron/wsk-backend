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
 * Palauttaa yhden kissan ID:n perusteella tai statuskoodin 404, jos kissaa ei löydy.
 * GET /api/v1/cats/:id
 */
const getCatById = async (req, res, next) => {
  try {
    const cat = await findCatById(req.params.id);
    if (cat) {
      res.json(cat);
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Lisää uuden kissan tietokantaan.
 * Asettaa omistajaksi kirjautuneen käyttäjän ID:n (res.locals.user.user_id).
 * POST /api/v1/cats
 */
const postCat = async (req, res, next) => {
  try {
    console.log('Form data (req.body):', req.body);
    console.log('File data (req.file):', req.file);

    const { cat_name, weight, birthdate } = req.body;
    const filename = req.file ? req.file.filename : req.body.filename;
    // Otetaan omistajan id kirjautuneelta käyttäjältä tai pyynnön bodysta
    const owner = res.locals.user ? res.locals.user.user_id : req.body.owner;

    const result = await addCat({
      cat_name,
      weight,
      owner,
      filename,
      birthdate,
    });

    if (result && result.cat_id) {
      res.status(201).json({ message: 'New cat added.', result });
    } else {
      res.sendStatus(400);
    }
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
      return res.sendStatus(404);
    }

    // Autorisointitarkistus
    if (
      res.locals.user.role !== 'admin' &&
      res.locals.user.user_id !== cat.owner
    ) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updateData = { ...req.body };
    delete updateData.cat_id;
    if (res.locals.user.role !== 'admin') {
      delete updateData.owner;
    }

    const result = await modifyCat(
      updateData,
      req.params.id,
      res.locals.user.user_id,
      res.locals.user.role
    );
    if (result) {
      res.json({ message: 'Cat item updated.', result });
    } else {
      res.sendStatus(404);
    }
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
      return res.sendStatus(404);
    }

    // Autorisointitarkistus
    if (
      res.locals.user.role !== 'admin' &&
      res.locals.user.user_id !== cat.owner
    ) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const result = await removeCat(
      req.params.id,
      res.locals.user.user_id,
      res.locals.user.role
    );
    if (result) {
      res.json({ message: 'Cat item deleted.', result });
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    next(error);
  }
};

export { getCat, getCatById, postCat, putCat, deleteCat };
