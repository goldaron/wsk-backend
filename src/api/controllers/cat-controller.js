import cats from '../models/cat-model.js';

const getAllCats = (req, res) => {
  res.json(cats);
};

const getOneCatById = (req, res) => {
  const cat = cats.find(cat => cat.id === parseInt(req.params.id));
  if (cat) {
    return res.json(cat);
  } else {
    return res.sendStatus(404);
  }
};

const postCat = (req, res) => {
  const newCat = {
    id: cats.length + 1,
    name: req.body.name,
    breed: req.body.breed,
    age: req.body.age
  };
  cats.push(newCat);
  res.status(201).json(newCat);
};

export { getAllCats, getOneCatById, postCat };
