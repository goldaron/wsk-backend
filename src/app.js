import express from 'express';
import router from './api/index.js';

const hostname = 'localhost';
const port = 3000;
const app = express();

// Käynnistää HTTP- palvelimen ja kuuntelee pyyntöjä määritetyssä portissa ja isäntänimessä.
app.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});

app.use(express.json());

app.use('/api/v1', router);

// app.use('/img', express.static('public'));
app.use(express.static('public'));