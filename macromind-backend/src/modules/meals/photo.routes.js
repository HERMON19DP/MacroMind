const express = require("express");
const router = express.Router();

const auth = require("../../middleware/auth");
const upload = require("../../config/multer");
const photoService = require("./photo.service");
const dailyAnalysisQuota = require("./dailyAnalysisQuota.service");

const multer = require("multer");

const uploadImage = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        error.statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

        if (error.code === "LIMIT_FILE_SIZE") {
          error.message = "Image must be 4 MB or smaller.";
        }
      } else {
        error.statusCode = 400;
      }

      return next(error);
    }

    next();
  });
};

router.post("/photo", auth, uploadImage, async (req, res, next) => {
  let reserved = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image.",
      });
    }

    await dailyAnalysisQuota.reserveAnalysis(req.user.id);
    reserved = true;

    const analysis = await photoService.analyzePhoto(
      req.file.buffer,
      req.file.mimetype,
    );

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    if (reserved) {
      try {
        await dailyAnalysisQuota.releaseAnalysis(req.user.id);
      } catch (releaseError) {
        console.error("Failed to release analysis quota:", releaseError);
      }
    }

    next(error);
  }
});

module.exports = router;
