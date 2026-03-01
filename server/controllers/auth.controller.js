const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models/index');
const { emailService } = require('../services/email.service');

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, phone, dateOfBirth, gender } = req.body;
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ error: 'Email already registered' });

    // Determine age group
    let ageGroup = 'unknown';
    if (dateOfBirth) {
      const age = new Date().getFullYear() - new Date(dateOfBirth).getFullYear();
      if (age < 20) ageGroup = '18-19';
      else if (age < 25) ageGroup = '20-24';
      else if (age < 30) ageGroup = '25-29';
      else if (age < 35) ageGroup = '30-34';
      else if (age < 45) ageGroup = '35-44';
      else ageGroup = '45+';
    }

    const user = await User.create({ firstName, lastName, email, password, phone, dateOfBirth, gender, ageGroup });
    const token = signToken(user);
    await emailService.sendWelcome(user);
    res.status(201).json({ token, user: user.toSafeJSON() });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(401).json({ error: 'Account suspended' });
    await user.update({ lastLogin: new Date() });
    const token = signToken(user);
    res.json({ token, user: user.toSafeJSON() });
  } catch (err) { next(err); }
};

exports.logout = async (req, res) => res.json({ message: 'Logged out' });

exports.getMe = async (req, res) => res.json(req.user.toSafeJSON());

exports.updateMe = async (req, res, next) => {
  try {
    const { firstName, lastName, phone, dateOfBirth, gender, fcmToken } = req.body;
    await req.user.update({ firstName, lastName, phone, dateOfBirth, gender, fcmToken });
    res.json(req.user.toSafeJSON());
  } catch (err) { next(err); }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ where: { email: req.body.email } });
    if (!user) return res.json({ message: 'If that email exists, a reset link has been sent' });
    const token = crypto.randomBytes(32).toString('hex');
    await user.update({ passwordResetToken: token, passwordResetExpires: new Date(Date.now() + 3600000) });
    await emailService.sendPasswordReset(user, token);
    res.json({ message: 'Password reset email sent' });
  } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const user = await User.findOne({ where: { passwordResetToken: token } });
    if (!user || new Date() > user.passwordResetExpires) return res.status(400).json({ error: 'Invalid or expired reset token' });
    await user.update({ password, passwordResetToken: null, passwordResetExpires: null });
    res.json({ message: 'Password reset successful' });
  } catch (err) { next(err); }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.body.userId);
    if (!user) return res.status(401).json({ error: 'User not found' });
    res.json({ token: signToken(user) });
  } catch (err) { next(err); }
};

exports.createAdminUser = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role, phone } = req.body;
    const user = await User.create({ firstName, lastName, email, password, role, phone });
    res.status(201).json(user.toSafeJSON());
  } catch (err) { next(err); }
};

exports.changeRole = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.update({ role: req.body.role });
    res.json(user.toSafeJSON());
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.update({ isActive: false });
    res.json({ message: 'User deactivated' });
  } catch (err) { next(err); }
};
