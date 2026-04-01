const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// @desc    Register user
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ message: 'User already exists' });
  const user = await User.create({ name, email, password });
  res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id) });
};

// @desc    Login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  // Step 1: Check if email exists
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ message: 'No account found with this email' });
  }

  // Step 2: Check if password is correct
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Incorrect password' });
  }

  // Step 3: Success
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id)
  });
};

// @desc    Get profile
const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

// @desc    Update profile
const updateProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const updateFields = {};
  if (req.body.name !== undefined) updateFields.name = req.body.name;
  if (req.body.phone !== undefined) updateFields.phone = req.body.phone;
  if (req.body.gender !== undefined) updateFields.gender = req.body.gender;
  if (req.body.dob !== undefined) updateFields.dob = req.body.dob;
  if (req.body.address !== undefined) updateFields.address = req.body.address;
  if (req.body.avatar !== undefined) updateFields.avatar = req.body.avatar;

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).select('-password');

  if (!updated) return res.status(404).json({ message: 'User not found' });

  res.json({
    _id: updated._id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    phone: updated.phone,
    gender: updated.gender,
    dob: updated.dob,
    address: updated.address,
    avatar: updated.avatar,
    token: generateToken(updated._id),
  });
};

module.exports = { registerUser, loginUser, getProfile, updateProfile };
