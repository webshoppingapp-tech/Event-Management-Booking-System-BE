const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { upload, cloudinary } = require('../config/cloudinary');
const User = require('../models/User');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

// Avatar upload / delete route
router.put('/profile/avatar', protect, (req, res, next) => {
  // If deleteAvatar flag sent, skip multer
  if (req.query.delete === 'true') return next();
  upload.single('avatar')(req, res, next);
}, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // ✅ Delete avatar case
    if (req.query.delete === 'true') {
      if (user.avatar) {
        try {
          const uploadIndex = user.avatar.indexOf('/upload/');
          if (uploadIndex !== -1) {
            const afterUpload = user.avatar.substring(uploadIndex + 8);
            const withoutVersion = afterUpload.replace(/^v\d+\//, '');
            const publicId = withoutVersion.replace(/\.[^/.]+$/, '');
            await cloudinary.uploader.destroy(publicId);
          }
        } catch (cloudErr) {
          console.error('Cloudinary delete error:', cloudErr.message);
        }
      }
      user.avatar = null;
      await user.save();
      return res.json({ avatar: null, message: 'Avatar deleted' });
    }

    // Upload case
    user.avatar = req.file.path;
    await user.save();
    res.json({ avatar: user.avatar });
  } catch (err) {
    res.status(500).json({ message: 'Avatar operation failed' });
  }
});

// ✅ Avatar delete route
router.delete('/profile/avatar', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Delete from Cloudinary if URL exists
    if (user.avatar) {
      try {
        // URL: https://res.cloudinary.com/<cloud>/image/upload/v123456/eventcraft/avatars/filename.jpg
        // public_id = eventcraft/avatars/filename (no extension, no version)
        const uploadIndex = user.avatar.indexOf('/upload/');
        if (uploadIndex !== -1) {
          const afterUpload = user.avatar.substring(uploadIndex + 8); // skip "/upload/"
          const withoutVersion = afterUpload.replace(/^v\d+\//, '');  // remove "v123456/"
          const publicId = withoutVersion.replace(/\.[^/.]+$/, '');   // remove extension
          await cloudinary.uploader.destroy(publicId);
        }
      } catch (cloudErr) {
        console.error('Cloudinary delete error:', cloudErr.message);
      }
    }

    user.avatar = null;
    await user.save();

    res.json({ message: 'Avatar deleted', avatar: null });
  } catch (err) {
    res.status(500).json({ message: 'Avatar delete failed' });
  }
});

module.exports = router;
