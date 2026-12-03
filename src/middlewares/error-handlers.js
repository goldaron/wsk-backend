import fs from 'fs';
import { validationResult } from 'express-validator';

/**
 * Middleware tuntemattomien reittien (404 Not Found) käsittelyyn.
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.status = 404;
  next(error);
};

/**
 * Keskitetty virheenkäsittely-middleware, joka palauttaa kaikki virheet JSON-muodossa.
 */
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  const status = err.status || (err.name === 'MulterError' ? 400 : 500);
  res.status(status).json({
    error: {
      message: err.message || 'Internal Server Error',
      status,
    },
  });
};

/**
 * Middleware express-validatorin keräämien validointivirheiden tarkistamiseen.
 * Jos validointivirheitä löytyy, siivoaa mahdollisesti ladatun väliaikaistiedoston
 * ja välittää virheen errorHandler-middlewarelle.
 */
const validationErrors = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file?.path) {
      await fs.promises.unlink(req.file.path).catch(() => {});
    }
    const messages = errors
      .array()
      .map((error) => `${error.path}: ${error.msg}`)
      .join(', ');
    const error = new Error(messages);
    error.status = 400;
    next(error);
    return;
  }
  next();
};

export { notFoundHandler, errorHandler, validationErrors };
