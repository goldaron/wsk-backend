import sharp from 'sharp';
import fs from 'fs';

/**
 * Middleware esikatselukuvan (thumbnail) luomiseen.
 * Suoritetaan tiedostonlataus-middlewaren (multer) jälkeen.
 * Lukee ladatun kuvan req.file.path -polusta ja tekee siitä 160x160 PNG -esikatselukuvan sharp-kirjastolla.
 * Tallentaa kuvan uploads-kansioon samalla tiedostonimellä ja _thumb -liitteellä.
 */
const createThumbnail = async (req, res, next) => {
  // Jos pyynnössä ei lähetetty tiedostoa, siirrytään suoraan seuraavaan middlewareen/ohjaimeen
  if (!req.file) {
    next();
    return;
  }

  console.log('Tiedoston polku esikatselukuvan luontia varten (req.file.path):', req.file.path);

  try {
    // 160x160 PNG-esikatselukuva sharpin promise-versiolla
    const thumbPngPath = `${req.file.path}_thumb.png`;
    const thumbPath = `${req.file.path}_thumb`;

    await sharp(req.file.path)
      .resize(160, 160)
      .png()
      .toFile(thumbPngPath);

    // Tehdään kopio myös ilman .png-päätettä (_thumb), jotta sekä <tiedosto>_thumb
    // että <tiedosto>_thumb.png ovat saatavilla uploads-kansiossa
    await fs.promises.copyFile(thumbPngPath, thumbPath).catch(() => {});

    console.log('Esikatselukuva luotu onnistuneesti:', thumbPngPath);
    next();
  } catch (error) {
    console.error('Virhe esikatselukuvan luonnissa:', error);
    next(error);
  }
};

export { createThumbnail };
