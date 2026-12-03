import express from 'express';
import cors from 'cors';
import api from './api/index.js';
import {
  errorHandler,
  notFoundHandler,
} from './middlewares/error-handlers.js';

const app = express();

// Sallitaan CORS (Cross-Origin Resource Sharing)
app.use(cors());

// Jäsennetään saapuvat pyynnöt, joissa on JSON-muotoinen data (Content-Type: application/json)
app.use(express.json());

// Jäsennetään URL-enkoodattu data, kuten perinteiset HTML-lomakkeet
app.use(express.urlencoded({ extended: true }));

// Tarjoillaan staattiset tiedostot "public"-kansiosta (esim. HTML, CSS, kuvat)
app.use(express.static('public'));

// Tarjoillaan myös palvelimelle ladatut kuvat uploads-kansiosta staattisina tiedostoina
app.use('/uploads', express.static('uploads'));

// Kiinnitetään API-reitit polun /api/v1 alle
app.use('/api/v1', api);

// Käsitellään tuntemattomat reitit (404)
app.use(notFoundHandler);

// Keskitetty virheenkäsittelijä (viimeinen middleware ketjussa)
app.use(errorHandler);

export default app;
