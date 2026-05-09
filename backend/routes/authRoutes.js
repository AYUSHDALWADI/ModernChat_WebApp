// const express = require('express');
// const {
//   registerUser,
//   authUser,
//   allUsers,
//   getUserProfile,
//   updateUserProfile   // ✅ correct,
// } = require('../controllers/authController');
// const { protect } = require('../middleware/authMiddleware');

// const router = express.Router();

// router.route('/').post(registerUser).get(protect, allUsers);
// router.route('/profile').put(protect, updateUserProfile);
// router.route('/:id').get(protect, getUserProfile);
// router.post('/login', authUser);

// module.exports = router;
  
const express = require('express');

const {
  registerUser,
  authUser,
  allUsers,
  getUserProfile,
  updateProfile,
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();


// REGISTER + SEARCH USERS
router.route('/')
  .post(registerUser)
  .get(protect, allUsers);


// LOGIN
router.post('/login', authUser);


// GET USER PROFILE
router.get('/:id', protect, getUserProfile);


// UPDATE PROFILE
router.put('/profile', protect, updateProfile);


module.exports = router;