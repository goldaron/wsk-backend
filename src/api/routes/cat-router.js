import express from 'express';
import { body, param } from 'express-validator';
import {
  deleteCat,
  getCat,
  getCatById,
  postCat,
  putCat,
} from '../controllers/cat-controller.js';
import { createThumbnail, upload } from '../../middlewares/upload.js';
import { authenticateToken } from '../../middlewares/authentication.js';
import { validationErrors } from '../../middlewares/error-handlers.js';

const catRouter = express.Router();

// GET /api/v1/cats - hakee kaikki kissat (julkinen)
// POST /api/v1/cats - vaatii autentikoinnin, validoi syötteet, tallentaa kuvan ja luo thumbnailin
catRouter
  .route('/')
  .get(getCat)
  .post(
    authenticateToken,
    upload.single('cat'),
    body('cat_name').trim().isLength({ min: 3, max: 50 }).escape(),
    body('weight').isFloat({ min: 0.1 }),
    body('owner').optional().isInt({ min: 1 }),
    body('birthdate').isDate(),
    validationErrors,
    createThumbnail,
    postCat
  );

// GET /api/v1/cats/:id - hakee kissan id:llä (julkinen)
// PUT /api/v1/cats/:id - vaatii autentikoinnin; vain omistaja tai admin saa muokata
// DELETE /api/v1/cats/:id - vaatii autentikoinnin; vain omistaja tai admin saa poistaa
catRouter
  .route('/:id')
  .get(param('id').isInt({ min: 1 }), validationErrors, getCatById)
  .put(
    authenticateToken,
    param('id').isInt({ min: 1 }),
    body('cat_name').optional().trim().isLength({ min: 3, max: 50 }).escape(),
    body('weight').optional().isFloat({ min: 0.1 }),
    body('owner').optional().isInt({ min: 1 }),
    body('birthdate').optional().isDate(),
    validationErrors,
    putCat
  )
  .delete(
    authenticateToken,
    param('id').isInt({ min: 1 }),
    validationErrors,
    deleteCat
  );

export default catRouter;
