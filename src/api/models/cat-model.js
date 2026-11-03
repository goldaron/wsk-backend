const cats = [
  {
    id: 8,
    name: 'Fluffy',
    birthdate: '2015-06-01',
    color: 'white',
    breed: 'Persian',
    weight: 4.5,
    owner: 'Matti Meikäläinen',
    imageUrl: 'https://placecats.com/300/240',
  },
  {
    id: 5,
    name: 'Whiskers',
    birthdate: '2018-09-15',
    color: 'gray',
    breed: 'Siamese',
    weight: 3.2,
    owner: 'Liisa Virtanen',
    imageUrl: 'https://placecats.com/300/240',
  },
  {
    id: 1,
    name: 'Shadow',
    birthdate: '2017-03-22',
    color: 'black',
    breed: 'Maine Coon',
    weight: 5.1,
    owner: 'Jukka Lahtinen',
    imageUrl: 'https://placecats.com/300/240',
  },
];

const getAllCats = (req, res) => {
  res.json(listAllCats());
};

const getCatById = (req, res) => {
  const cat = getCatById(req.params.id);
  if (cat) {
    res.json(cat);
  } else {
    res.sendStatus(404);
  }
};

const addCat = (cat) => {
    const {cat_name, weight, owner, filename, birthdate} = cat;
    const newId = cats[0].cat_id +1;
    cats.unshift({
      id: newId,
      name: cat_name,
      weight: weight,
      owner: owner,
      imageUrl: filename,
      birthdate: birthdate
    });
    return { cat_id: newId };
}

const postCat = (req, res) => {
  const result = addCat(req.body);
  if (result.cat_id) {
    res.status(201);
    res.json({ message: 'New cat added.', result });
  } else {
    res.sendStatus(400);
  }
};

const putCat = (req, res) => {
  // not implemented in this example, this is homework
  res.sendStatus(200);
};

const deleteCat = (req, res) => {
  // not implemented in this example, this is homework
  res.sendStatus(200);
};

export { getAllCats, getCatById, postCat, putCat, deleteCat };