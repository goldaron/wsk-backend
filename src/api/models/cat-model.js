// Mock-data kissoista
const catItems = [
  {
    cat_id: 9592,
    cat_name: 'Frank',
    weight: 11,
    owner: 3609,
    filename: 'f3dbafakjsdfhg4',
    birthdate: '2021-10-12',
  },
  {
    cat_id: 9590,
    cat_name: 'Mittens',
    weight: 8,
    owner: 3602,
    filename: 'f3dasdfkjsdfhgasdf',
    birthdate: '2021-10-12',
  },
];

/**
 * Palauttaa kaikki kissat taulukosta.
 * @returns {Array} Lista kaikista kissoista
 */
const listAllCats = () => {
  return catItems;
};

/**
 * Etsii kissan id:n perusteella.
 * @param {number|string} id - Etsittävän kissan tunniste
 * @returns {Object|undefined} Löydetty kissa tai undefined
 */
const findCatById = (id) => {
  return catItems.find((item) => item.cat_id == id || item.id == id);
};

/**
 * Lisää uuden kissan taulukon alkuun.
 * Tallentaa myös multerin generoiman tiedostonimen.
 * @param {Object} cat - Kissan tiedot (cat_name, weight, owner, filename, birthdate)
 * @returns {Object} Objekti, joka sisältää uuden kissan id:n { cat_id: newId }
 */
const addCat = (cat) => {
  const { cat_name, weight, owner, filename, birthdate } = cat;
  // Määritetään uudelle kissalle ID (jos taulukossa on kissoja, kasvatetaan suurinta ID:tä)
  const newId = catItems.length > 0 ? catItems[0].cat_id + 1 : 1;

  catItems.unshift({
    cat_id: newId,
    cat_name,
    weight: Number(weight),
    owner: Number(owner),
    filename: filename || '',
    birthdate,
  });

  return { cat_id: newId };
};

export { listAllCats, findCatById, addCat };
