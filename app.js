import express from 'express';

const hostname = 'localhost';
const port = 3000;
const app = express();

  const cats = [
    { id: 1,
      name: 'Fluffy',
      birthdate: '2015-06-01',
      color: 'white',
      breed: 'Persian',
      weight: 4.5,
      owner: 'Matti Meikäläinen',
      imageUrl: 'https://placecats.com/300/240',
    },
    { id: 2,
      name: 'Whiskers',
      birthdate: '2018-09-15',
      color: 'gray',
      breed: 'Siamese',
      weight: 3.2,
      owner: 'Liisa Virtanen',
      imageUrl: 'https://placecats.com/300/240',
    },
    { id: 3,
      name: 'Shadow',
      birthdate: '2017-03-22',
      color: 'black',
      breed: 'Maine Coon',
      weight: 5.1,
      owner: 'Jukka Lahtinen',
      imageUrl: 'https://placecats.com/300/240',
    },
  ];

// Käynnistää HTTP- palvelimen ja kuuntelee pyyntöjä määritetyssä portissa ja isäntänimessä.
app.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});

// Express kutsuu tätä funktiota aina, kun käyttäjä tekee GET-pyynnön juuripolkuun ('/').
// Funktio ottaa vastaan kaksi parametria: req (request) ja res (response).
app.get('/api/v1', (req, res) => {
  res.send('Hello 666!');
});

app.get('/api/v1/cats/:id', (req, res) => {
  const cat = cats.find(cat => cat.id === parseInt(req.params.id));
  if (cat) {
    return res.json(cat);
  } else {
    return res.sendStatus(404);
  }
});

// app.use('/img', express.static('public'));
app.use(express.static('public'));