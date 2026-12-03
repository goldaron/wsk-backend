import promisePool from '../../utils/database.js';

/**
 * Hakee kaikki kissat tietokannasta ja liittää mukaan omistajan nimen (owner_name).
 * @returns {Promise<Array>} Lista kaikista kissoista
 */
const listAllCats = async () => {
  const [rows] = await promisePool.query(
    `SELECT wsk_cats.*, wsk_users.name AS owner_name
     FROM wsk_cats
     JOIN wsk_users ON wsk_cats.owner = wsk_users.user_id`
  );
  return rows;
};

/**
 * Etsii kissan ID:n perusteella ja liittää mukaan omistajan nimen (owner_name).
 * @param {number|string} id - Etsittävän kissan ID
 * @returns {Promise<Object|false>} Kissa-objekti tai false jos ei löydy
 */
const findCatById = async (id) => {
  const [rows] = await promisePool.execute(
    `SELECT wsk_cats.*, wsk_users.name AS owner_name
     FROM wsk_cats
     JOIN wsk_users ON wsk_cats.owner = wsk_users.user_id
     WHERE wsk_cats.cat_id = ?`,
    [id]
  );
  if (rows.length === 0) {
    return false;
  }
  return rows[0];
};

/**
 * Lisää uuden kissan tietokantaan.
 * @param {Object} cat - Kissan tiedot (cat_name, weight, owner, filename, birthdate)
 * @returns {Promise<Object|false>} { cat_id: insertId } tai false
 */
const addCat = async (cat) => {
  const { cat_name, weight, owner, filename, birthdate } = cat;
  const sql = `INSERT INTO wsk_cats (cat_name, weight, owner, filename, birthdate)
               VALUES (?, ?, ?, ?, ?)`;
  const params = [cat_name, weight, owner, filename, birthdate];
  const [rows] = await promisePool.execute(sql, params);
  if (rows.affectedRows === 0) {
    return false;
  }
  return { cat_id: rows.insertId };
};

/**
 * Päivittää kissan tiedot tietokantaan.
 * Admin voi päivittää minkä tahansa kissan; tavallinen käyttäjä vain oman kissansa.
 * @param {Object} cat - Päivitettävät kentät
 * @param {number|string} id - Kissan ID
 * @param {number} userId - Kirjautuneen käyttäjän ID
 * @param {string} role - Kirjautuneen käyttäjän rooli ('admin' tai 'user')
 * @returns {Promise<Object|false>} { message: 'success' } tai false
 */
const modifyCat = async (cat, id, userId, role) => {
  let sql;
  if (role === 'admin') {
    sql = promisePool.format('UPDATE wsk_cats SET ? WHERE cat_id = ?', [
      cat,
      id,
    ]);
  } else {
    sql = promisePool.format(
      'UPDATE wsk_cats SET ? WHERE cat_id = ? AND owner = ?',
      [cat, id, userId]
    );
  }
  const [rows] = await promisePool.execute(sql);
  if (rows.affectedRows === 0) {
    return false;
  }
  return { message: 'success' };
};

/**
 * Poistaa kissan tietokannasta.
 * Admin voi poistaa minkä tahansa kissan; tavallinen käyttäjä vain oman kissansa.
 * @param {number|string} id - Poistettavan kissan ID
 * @param {number} userId - Kirjautuneen käyttäjän ID
 * @param {string} role - Kirjautuneen käyttäjän rooli ('admin' tai 'user')
 * @returns {Promise<Object|false>} { message: 'success' } tai false
 */
const removeCat = async (id, userId, role) => {
  let rows;
  if (role === 'admin') {
    [rows] = await promisePool.execute(
      'DELETE FROM wsk_cats WHERE cat_id = ?',
      [id]
    );
  } else {
    [rows] = await promisePool.execute(
      'DELETE FROM wsk_cats WHERE cat_id = ? AND owner = ?',
      [id, userId]
    );
  }
  if (rows.affectedRows === 0) {
    return false;
  }
  return { message: 'success' };
};

export { listAllCats, findCatById, addCat, modifyCat, removeCat };
