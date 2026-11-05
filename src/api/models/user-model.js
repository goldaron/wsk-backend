import promisePool from '../../utils/database.js';

/**
 * Hakee kaikki käyttäjät tietokannasta.
 * Salasanaa ei palauteta tietoturvasyistä.
 * @returns {Promise<Array>} Lista käyttäjistä
 */
const listAllUsers = async () => {
  const [rows] = await promisePool.query(
    'SELECT user_id, name, username, email, role FROM wsk_users'
  );
  return rows;
};

/**
 * Etsii käyttäjän ID:n perusteella.
 * @param {number|string} id - Käyttäjän ID
 * @returns {Promise<Object|false>} Käyttäjäobjekti tai false jos ei löydy
 */
const findUserById = async (id) => {
  const [rows] = await promisePool.execute(
    'SELECT user_id, name, username, email, role FROM wsk_users WHERE user_id = ?',
    [id]
  );
  if (rows.length === 0) {
    return false;
  }
  return rows[0];
};

/**
 * Lisää uuden käyttäjän tietokantaan.
 * @param {Object} user - Käyttäjän tiedot (name, username, email, password, role)
 * @returns {Promise<Object|false>} { user_id: insertId } tai false
 */
const addUser = async (user) => {
  const { name, username, email, password, role } = user;
  const sql = `INSERT INTO wsk_users (name, username, email, password, role)
               VALUES (?, ?, ?, ?, ?)`;
  const params = [name, username, email, password, role || 'user'];
  const [rows] = await promisePool.execute(sql, params);
  if (rows.affectedRows === 0) {
    return false;
  }
  return { user_id: rows.insertId };
};

/**
 * Päivittää käyttäjän tiedot tietokantaan.
 * @param {Object} user - Päivitettävät kentät
 * @param {number|string} id - Käyttäjän ID
 * @returns {Promise<Object|false>} { message: 'success' } tai false
 */
const modifyUser = async (user, id) => {
  const sql = promisePool.format(`UPDATE wsk_users SET ? WHERE user_id = ?`, [
    user,
    id,
  ]);
  const [rows] = await promisePool.execute(sql);
  if (rows.affectedRows === 0) {
    return false;
  }
  return { message: 'success' };
};

/**
 * Poistaa käyttäjän ja kaikki käyttäjälle kuuluvat kissat transaktiolla (data integrity).
 * Transaktio varmistaa, että kissat ja käyttäjä poistetaan yhdessä atomisesti,
 * eikä viiteavainrajoite (foreign key constraint) estä poistoa.
 * @param {number|string} id - Poistettavan käyttäjän ID
 * @returns {Promise<Object|false>} { message: 'success' } tai false
 */
const removeUser = async (id) => {
  const connection = await promisePool.getConnection();
  try {
    // Aloitetaan transaktio
    await connection.beginTransaction();

    // 1. Poistetaan ensin käyttäjälle kuuluvat kissat viiteavaimen vuoksi
    await connection.execute('DELETE FROM wsk_cats WHERE owner = ?', [id]);

    // 2. Poistetaan itse käyttäjä
    const [result] = await connection.execute(
      'DELETE FROM wsk_users WHERE user_id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      // Jos käyttäjää ei löytynyt, perutaan muutokset
      await connection.rollback();
      return false;
    }

    // 3. Vahvistetaan transaktio
    await connection.commit();
    return { message: 'success' };
  } catch (error) {
    // Virhetilanteessa perutaan kaikki transaktion toimenpiteet
    await connection.rollback();
    throw error;
  } finally {
    // Vapautetaan yhteys aina takaisin connection pooliin
    connection.release();
  }
};

/**
 * Hakee tietyn käyttäjän omistamat kissat.
 * Mukana myös omistajan nimi (owner_name).
 * @param {number|string} userId - Käyttäjän ID
 * @returns {Promise<Array>} Lista käyttäjän kissoista
 */
const findCatsByUserId = async (userId) => {
  const [rows] = await promisePool.execute(
    `SELECT wsk_cats.*, wsk_users.name AS owner_name
     FROM wsk_cats
     JOIN wsk_users ON wsk_cats.owner = wsk_users.user_id
     WHERE wsk_cats.owner = ?`,
    [userId]
  );
  return rows;
};

export {
  listAllUsers,
  findUserById,
  addUser,
  modifyUser,
  removeUser,
  findCatsByUserId,
};
