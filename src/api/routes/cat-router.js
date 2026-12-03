import express from 'express';
import multer from 'multer';
import {
  deleteCat,
  getCat,
  getCatById,
  postCat,
  putCat,
} from '../controllers/cat-controller.js';
import { createThumbnail } from '../../middlewares/upload.js';
import { authenticateToken } from '../../middlewares/authentication.js';

const upload = multer({ dest: 'uploads/' });

const catRouter = express.Router();

// GET /api/v1/cats - hakee kaikki kissat (julkinen)
// POST /api/v1/cats - vaatii autentikoinnin, tallentaa kuvan ja luo thumbnailin
catRouter
  .route('/')
  .get(getCat)
  .post(authenticateToken, upload.single('cat'), createThumbnail, postCat);

// GET /api/v1/cats/:id - hakee kissan id:llä (julkinen)
// PUT /api/v1/cats/:id - vaatii autentikoinnin; vain omistaja tai admin saa muokata
// DELETE /api/v1/cats/:id - vaatii autentikoinnin; vain omistaja tai admin saa poistaa
catRouter
  .route('/:id')
  .get(getCatById)
  .put(authenticateToken, putCat)
  .delete(authenticateToken, deleteCat);

export default catRouter;
