const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { allMessages, sendMessage, searchMessages } = require('../controllers/messageController');

const router = express.Router();

router.route('/search').get(protect, searchMessages);
router.route('/:chatId').get(protect, allMessages);
router.route('/').post(protect, sendMessage);

module.exports = router;

const { upload } = require('../config/cloudinary');

router.post('/upload', protect, upload.single('media'), (req, res) => {
  try {
    res.status(200).json({
      mediaUrl: req.file.path, // 👈 cloudinary URL
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Upload failed' });
  }
});