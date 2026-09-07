const express = require('express');
const multer = require('multer');
const router = express.Router();

const {
  uploadProfilePhoto,
  uploadCoverPhoto,
  uploadPublicationImage
} = require('./uploads.controller');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/profile-photo', upload.single('file'), uploadProfilePhoto);
router.post('/cover-photo', upload.single('file'), uploadCoverPhoto);
router.post('/publication-image', upload.single('file'), uploadPublicationImage);

module.exports = router;
