import app from './app.js';

// Palvelimen verkko-osoite ja portti
const hostname = '127.0.0.1';
const port = 3000;

// Käynnistetään Express-palvelin kuuntelemaan saapuvia pyyntöjä
app.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});
