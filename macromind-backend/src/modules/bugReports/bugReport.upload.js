const multer = require("multer");

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1 MB

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    files: 3,
    fileSize: MAX_FILE_SIZE,
    fields: 2,
    fieldSize: 10 * 1024, // 10 KB per text field
    parts: 5, // 3 files + 2 text fields
  },

  fileFilter: (req, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error("Screenshots must be JPG, PNG, or WebP images."),
      );
    }

    callback(null, true);
  },
});

module.exports = upload;
