const express = require('express');
const { getAppConfig, getMenu } = require('./config.controller');
const { authenticate } = require('../../middleware/auth.middleware');

const router = express.Router();

// Public — the login screen needs it before anyone is signed in
router.get('/app', getAppConfig);

// Sidebar menu for the signed-in user's role
router.get('/menu', authenticate, getMenu);

module.exports = router;
