import { addCat, findCatById, listAllCats } from '../models/cat-model.js';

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
 * Lisää uuden kissan mock-tietokantaan.
 * Lukee kentät req.body:stä ja tiedostonimen req.file:stä (multer).
 * POST /api/v1/cats
 */
const postCat = (req, res) => {
  // Tehtävänanto: Tulostetaan konsoliin saapunut lomakedata (req.body) ja tiedostodata (req.file)
  console.log('Form data (req.body):', req.body);
  console.log('File data (req.file):', req.file);

  const { cat_name, weight, owner, birthdate } = req.body;
  // Jos tiedosto ladattiin multerin kautta, otetaan sen generoima tiedostonimi (req.file.filename)
  const filename = req.file ? req.file.filename : req.body.filename;

  const result = addCat({
    cat_name,
    weight,
    owner,
    filename,
    birthdate,
  });

  if (result.cat_id) {
    res.status(201).json({ message: 'New cat added.', result });
  } else {
    res.sendStatus(400);
  }
};

/**
 * Päivittää kissan tiedot.
 * Tehtävänanto: Palauttaa kovakoodatun JSON-vastauksen { message: 'Cat item updated.' }
 * PUT /api/v1/cats/:id
 */
const putCat = (req, res) => {
  res.json({ message: 'Cat item updated.' });
};

/**
 * Poistaa kissan.
 * Tehtävänanto: Palauttaa kovakoodatun JSON-vastauksen { message: 'Cat item deleted.' }
 * DELETE /api/v1/cats/:id
 */
const deleteCat = (req, res) => {
  res.json({ message: 'Cat item deleted.' });
};

export { getCat, getCatById, postCat, putCat, deleteCat };
