const multer = require("multer");

const MAX_IMAGE_SIZE = 4 * 1024 * 1024;

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error("Only JPG, PNG, and WebP images are supported."),
      );
    }

    callback(null, true);
  },
});

module.exports = upload;
