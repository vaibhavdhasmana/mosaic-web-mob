const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const UPLOAD_DIR = process.env.LOCAL_UPLOAD_DIR || 'uploads';
const BASE_URL = process.env.PUBLIC_BASE_URL || 'http://localhost:5000';

// Make sure the uploads dir exists
const fullDir = path.join(__dirname, '..', '..', UPLOAD_DIR);
if (!fs.existsSync(fullDir)) {
  fs.mkdirSync(fullDir, { recursive: true });
}

/**
 * Saves a buffer to local disk and returns a public URL.
 * @param {Buffer} buffer - file buffer (from multer memoryStorage)
 * @param {string} originalName - original filename (used for extension)
 * @returns {Promise<string>} public URL to access the file
 */
async function upload(buffer, originalName = 'photo.jpg') {
  const ext = path.extname(originalName) || '.jpg';
  const filename = `${uuidv4()}${ext}`;
  const filepath = path.join(fullDir, filename);

  fs.writeFileSync(filepath, buffer);

  return `${BASE_URL}/${UPLOAD_DIR}/${filename}`;
}

module.exports = { upload };
