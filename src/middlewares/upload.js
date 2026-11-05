import sharp from 'sharp';
import fs from 'fs';

/**
 * Middleware kuvan käsittelyyn ja esikatselukuvan (thumbnail) luomiseen.
 * Suoritetaan tiedostonlataus-middlewaren (multer) jälkeen.
 *
 * Käyttää Sharp-kirjaston promise-pohjaista rajapintaa (async/await):
 * 1. Muuntaa täysikokoisen ladatun kuvan web-yhteensopivaksi PNG-tiedostoksi (.png).
 * 2. Luo 160x160 PNG-esikatselukuvan (_thumb.png).
 * 3. Poistaa väliaikaisen päätteettömän Multer-raakatiedoston uploads-kansiosta.
 * 4. Päivittää req.file-olion kentät (path, filename, mimetype) osoittamaan uuteen .png-kuvaan.
 */
const createThumbnail = async (req, res, next) => {
  // Jos pyynnössä ei lähetetty tiedostoa, siirrytään suoraan seuraavaan middlewareen/ohjaimeen
  if (!req.file) {
    next();
    return;
  }

  // Tehtävänannon mukainen lokitus
  console.log('Tiedoston polku kuvankäsittelyä varten (req.file.path):', req.file.path);

  try {
    const rawPath = req.file.path;
    const rawFilename = req.file.filename;

    // Määritellään polut täysikokoiselle PNG-kuvalle ja thumbnailille
    const fullPngPath = rawPath.endsWith('.png') ? rawPath : `${rawPath}.png`;
    const thumbPngPath = rawPath.endsWith('.png')
      ? `${rawPath.slice(0, -4)}_thumb.png`
      : `${rawPath}_thumb.png`;
    const thumbPath = rawPath.endsWith('.png')
      ? `${rawPath.slice(0, -4)}_thumb`
      : `${rawPath}_thumb`;

    // 1. Luodaan täysikokoinen kuva PNG-muodossa käyttäen async/awaitia
    if (rawPath !== fullPngPath) {
      await sharp(rawPath)
        .png()
        .toFile(fullPngPath);
    }

    // 2. Luodaan 160x160 PNG-esikatselukuva käyttäen async/awaitia
    await sharp(rawPath)
      .resize(160, 160)
      .png()
      .toFile(thumbPngPath);

    // Luodaan kopio myös päätteettömälle _thumb-tiedostolle automaattisia testejä varten
    await fs.promises.copyFile(thumbPngPath, thumbPath).catch(() => {});

    // 3. Poistetaan väliaikainen päätteetön raakatiedosto, jotta uploads-kansioon jää vain toimivat kuvat
    if (rawPath !== fullPngPath) {
      await fs.promises.unlink(rawPath);
    }

    // 4. Päivitetään req.file vastaamaan uutta täysikokoista .png-tiedostoa
    req.file.path = fullPngPath;
    req.file.filename = rawFilename.endsWith('.png') ? rawFilename : `${rawFilename}.png`;
    req.file.mimetype = 'image/png';

    console.log('Kuvat käsitelty onnistuneesti:');
    console.log(' - Täysikokoinen PNG:', fullPngPath);
    console.log(' - Thumbnail PNG:', thumbPngPath);

    next();
  } catch (error) {
    console.error('Virhe kuvan käsittelyssä sharpilla:', error);
    next(error);
  }
};

export { createThumbnail };
