# WSK Backend API (Week 3)

Express.js REST API -palvelin Web-sovelluskehitys (WSK) -kurssin Week 3 -tehtäville.

## Käyttöönotto

1. Asenna riippuvuudet:
   ```bash
   npm install
   ```
2. Kopioi `.env.example` tiedostoksi `.env` ja täytä tietokanta- sekä JWT-asetukset (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`).
3. Tuo tietokantarakenne tiedostosta `db/cats-db.sql` MySQL/MariaDB-tietokantaan.
4. Käynnistä palvelin:
   ```bash
   npm run dev   # kehitystila (nodemon)
   npm start     # tuotantotila (node)
   ```

## Reitit ja autorisointisäännöt

### Autentikointi (`/api/v1/auth`)
- `POST /api/v1/auth/login` – Julkinen. Kirjautuu sisään (`username`, `password`) ja palauttaa JWT-tokenin.
- `GET /api/v1/auth/me` – Vaatii JWT-tokenin (`Authorization: Bearer <token>`). Palauttaa kirjautuneen käyttäjän tiedot.

### Kissat (`/api/v1/cats`)
- `GET /api/v1/cats` – Julkinen. Palauttaa kaikki kissat omistajan nimellä (`owner_name`).
- `GET /api/v1/cats/:id` – Julkinen. Palauttaa yhden kissan ID:n perusteella.
- `POST /api/v1/cats` – Vaatii kirjautumisen (JWT). Tallentaa kuvan (`cat`-kenttä) ja luo 160x160 PNG-esikatselukuvan.
- `PUT /api/v1/cats/:id` – Vaatii kirjautumisen (JWT). Vain kissan omistaja tai `admin`-roolin käyttäjä saa muokata.
- `DELETE /api/v1/cats/:id` – Vaatii kirjautumisen (JWT). Vain kissan omistaja tai `admin`-roolin käyttäjä saa poistaa.

### Käyttäjät (`/api/v1/users`)
- `GET /api/v1/users` – Julkinen. Palauttaa kaikki käyttäjät ilman salasanoja.
- `GET /api/v1/users/:id` – Julkinen. Palauttaa yhden käyttäjän tiedot ilman salasanaa.
- `GET /api/v1/users/:id/cats` – Julkinen. Palauttaa käyttäjän omistamat kissat.
- `POST /api/v1/users` – Julkinen. Rekisteröi uuden käyttäjän (salasana tiivistetään bcryptillä).
- `PUT /api/v1/users/:id` – Vaatii kirjautumisen (JWT). Vain käyttäjä itse tai `admin` saa muokata (roolia voi muuttaa vain `admin`).
- `DELETE /api/v1/users/:id` – Vaatii kirjautumisen (JWT). Vain käyttäjä itse tai `admin` saa poistaa (poistaa samalla käyttäjän kissat transaktiossa).

## Virheenkäsittely ja syötteiden validointi (Assignment 7)

- Kaikki tuntemattomat reitit käsitellään `notFoundHandler`-middlewarella (`404 Not Found`) ja kaikki virheet palautetaan yhtenäisessä JSON-muodossa `errorHandler`-middlewaren kautta: `{ "error": { "message": "...", "status": 400 } }`.
- Kaikki syötteet validoidaan ja sanitoidaan `express-validator`-kirjastolla ja `validationErrors`-middlewarella.
- Tiedostolataukset rajoitetaan Multerin `limits`- (max 10 MB) ja `fileFilter`-asetuksilla vain kuva- ja videotiedostoihin (`src/middlewares/upload.js`).
