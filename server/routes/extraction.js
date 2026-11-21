const express  = require('express');
const router   = express.Router();
const { protect } = require('../middleware/auth');
const upload   = require('../middleware/upload');
const { extractFile, extractURL } = require('../controllers/extractionController');

router.post('/file', protect, upload.single('file'), extractFile);
router.post('/url',  protect, extractURL);

module.exports = router;
