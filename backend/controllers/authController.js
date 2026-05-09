
// const updateProfile = async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id);

//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     // ✅ SAFE BODY HANDLING
//     const name = req.body?.name;
//     const bio = req.body?.bio;
//     const dob = req.body?.dob;

//     if (name) user.name = name;
//     if (bio) user.bio = bio;

//     // 🔥 MAIN FIX (avatar from multer)
//     if (req.file) {
//       user.avatar = req.file.path;
//     }

//     // ✅ SAFE DOB
//     if (dob) {
//       const parsed = new Date(dob);
//       if (!isNaN(parsed)) user.dob = parsed;
//     }

//     await user.save();

//     res.json(user);
//   } catch (error) {
//     console.error("PROFILE ERROR:", error);
//     res.status(500).json({ message: error.message });
//   }
// };

// module.exports = { registerUser, authUser, allUsers, getUserProfile, updateProfile };

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../config/generateToken");
const { cloudinary } = require("../config/cloudinary");


// ================= REGISTER =================
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // direct password save
    // hashing User model me automatically ho rahi hai
    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        avatar: user.avatar,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({
        message: "Invalid user data",
      });
    }

  } catch (error) {

    console.log("REGISTER ERROR:", error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};


// ================= LOGIN =================
const authUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      bio: user.bio,
      avatar: user.avatar,
      token: generateToken(user._id),
    });

  } catch (error) {
    console.log("LOGIN ERROR:", error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};


// ================= ALL USERS =================
const allUsers = async (req, res) => {
  try {
    const keyword = req.query.search
      ? {
          $or: [
            { name: { $regex: req.query.search, $options: "i" } },
            { email: { $regex: req.query.search, $options: "i" } },
          ],
        }
      : {};

    const users = await User.find(keyword).find({
      _id: { $ne: req.user._id },
    });

    res.json(users);

  } catch (error) {
    console.log("ALL USERS ERROR:", error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};


// ================= GET PROFILE =================
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);

  } catch (error) {
    console.log("GET PROFILE ERROR:", error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};


// ================= UPDATE PROFILE =================
const updateProfile = async (req, res) => {
  try {

    let avatarUrl = req.body.avatar;

    // base64 image upload
    if (avatarUrl && avatarUrl.startsWith("data:image")) {

      const uploadRes = await cloudinary.uploader.upload(
        avatarUrl,
        {
          folder: "avatars",
        }
      );

      avatarUrl = uploadRes.secure_url;
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.name = req.body.name || user.name;
    user.bio = req.body.bio || user.bio;
    user.dob = req.body.dob || user.dob;
    user.avatar = avatarUrl || user.avatar;

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      bio: updatedUser.bio,
      avatar: updatedUser.avatar,
      dob: updatedUser.dob,
      token: generateToken(updatedUser._id),
    });

  } catch (error) {

    console.log("PROFILE UPDATE ERROR:", error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};


module.exports = {
  registerUser,
  authUser,
  allUsers,
  getUserProfile,
  updateProfile,
};

