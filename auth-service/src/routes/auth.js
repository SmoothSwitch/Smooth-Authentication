const express = require('express');
const router = express.Router();
const { register, login, verifyTwoFactor, logout } = require('../controllers/authController');

router.post('/register',    register);
router.post('/login',       login);
router.post('/verify-2fa',  verifyTwoFactor);
router.post('/logout',      logout);

module.exports = router;
