import express from 'express';
import multer from 'multer';
import {
  getCat,
  getCatById,
  postCat,
  putCat,
  deleteCat,
} from '../controllers/cat-controller.js';
import { createThumbnail } from '../../middlewares/upload.js';

// Määritellään multer-tallennuskansio uploads-kansioon (Assignment 3)
const upload = multer({ dest: 'uploads/' });

const catRouter = express.Router();

// GET /api/v1/cats - hakee kaikki kissat
// POST /api/v1/cats - lataa kuvan (kenttä: 'cat'), luo thumbnailin ja lisää uuden kissan (Assignment 3 & 4)
catRouter
  .route('/')
  .get(getCat)
  .post(upload.single('cat'), createThumbnail, postCat);

// GET /api/v1/cats/:id - hakee yhden kissan id:n perusteella
// PUT /api/v1/cats/:id - päivittää kissan tiedot
// DELETE /api/v1/cats/:id - poistaa kissan
catRouter
  .route('/:id')
  .get(getCatById)
  .put(putCat)
  .delete(deleteCat);

export default catRouter;
