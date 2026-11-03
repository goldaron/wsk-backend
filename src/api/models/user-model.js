// Mock-data käyttäjistä
const userItems = [
  {
    user_id: 3609,
    name: 'John Doe',
    username: 'johndoe',
    email: 'john@metropolia.fi',
    role: 'user',
    password: 'password',
  },
  {
    user_id: 3602,
    name: 'Jane Smith',
    username: 'janesmith',
    email: 'jane@metropolia.fi',
    role: 'admin',
    password: 'password123',
  },
];

/**
 * Palauttaa kaikki käyttäjät taulukosta.
 * @returns {Array} Lista kaikista käyttäjistä
 */
const listAllUsers = () => {
  return userItems;
};

/**
 * Etsii käyttäjän ID:n perusteella.
 * @param {number|string} id - Etsittävän käyttäjän tunniste
 * @returns {Object|undefined} Löydetty käyttäjä tai undefined
 */
const findUserById = (id) => {
  return userItems.find((item) => item.user_id == id);
};

/**
 * Lisää uuden käyttäjän taulukon alkuun.
 * @param {Object} user - Käyttäjän tiedot (name, username, email, role, password)
 * @returns {Object} Objekti, joka sisältää uuden käyttäjän id:n { user_id: newId }
 */
const addUser = (user) => {
  const { name, username, email, role, password } = user;
  const newId = userItems.length > 0 ? userItems[0].user_id + 1 : 1;

  userItems.unshift({
    user_id: newId,
    name,
    username,
    email,
    role: role || 'user',
    password,
  });

  return { user_id: newId };
};

export { listAllUsers, findUserById, addUser };
