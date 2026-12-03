import multer from 'multer';
import sharp from 'sharp';
import fs from 'fs';

/**
 * Multer-konfiguraatio tiedostojen lataamiseen.
 * Sallii enintään 10 MB kokoiset kuva- ja videotiedostot.
 */
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // max 10 MB
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.startsWith('image/') ||
      file.mimetype.startsWith('video/')
    ) {
      cb(null, true);
    } else {
      const error = new Error('Only images and videos are allowed!');
      error.status = 400;
      cb(error, false);
    }
  },
});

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
  // Jos pyynnössä ei lähetetty tiedostoa tai se ei ole kuva, siirrytään suoraan eteenpäin
  if (!req.file || !req.file.mimetype.startsWith('image/')) {
    next();
    return;
  }

  console.log('Tiedoston polku kuvankäsittelyä varten (req.file.path):', req.file.path);

  try {
    const rawPath = req.file.path;
    const rawFilename = req.file.filename;

    const fullPngPath = rawPath.endsWith('.png') ? rawPath : `${rawPath}.png`;
    const thumbPngPath = rawPath.endsWith('.png')
      ? `${rawPath.slice(0, -4)}_thumb.png`
      : `${rawPath}_thumb.png`;
    const thumbPath = rawPath.endsWith('.png')
      ? `${rawPath.slice(0, -4)}_thumb`
      : `${rawPath}_thumb`;

    if (rawPath !== fullPngPath) {
      await sharp(rawPath).png().toFile(fullPngPath);
    }

    await sharp(rawPath).resize(160, 160).png().toFile(thumbPngPath);

    await fs.promises.copyFile(thumbPngPath, thumbPath).catch(() => {});

    if (rawPath !== fullPngPath) {
      await fs.promises.unlink(rawPath);
    }

    req.file.path = fullPngPath;
    req.file.filename = rawFilename.endsWith('.png')
      ? rawFilename
      : `${rawFilename}.png`;
    req.file.mimetype = 'image/png';

    next();
  } catch (error) {
    console.error('Virhe kuvan käsittelyssä sharpilla:', error);
    error.status = 400;
    next(error);
  }
};

export { upload, createThumbnail };
