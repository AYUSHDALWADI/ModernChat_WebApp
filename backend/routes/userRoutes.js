// router.put('/profile', protect, updateUserProfile);
// const express = require('express');
// const router = express.Router();

// const { protect } = require('../middleware/authMiddleware');
// const { updateProfile, getUserProfile } = require('../controllers/authController');
// const { upload } = require('../config/cloudinary');

// router.put('/profile', protect, upload.single('avatar'), updateProfile);

// module.exports = router;
const express = require('express');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

const {
  updateProfile,
  getUserProfile,
} = require('../controllers/authController');


// UPDATE PROFILE
router.put('/profile', protect, updateProfile);


// GET PROFILE
router.get('/:id', protect, getUserProfile);


module.exports = router;