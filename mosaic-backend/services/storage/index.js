const driver = process.env.STORAGE_DRIVER || 'local';

let storage;

switch (driver) {
  case 's3':
    storage = require('./s3.storage');
    break;
  case 'cloudinary':
    storage = require('./cloudinary.storage');
    break;
  case 'local':
  default:
    storage = require('./local.storage');
    break;
}

console.log(`📦 Storage driver in use: ${driver}`);

module.exports = storage;
