const express = require('express');
const router = express.Router();
const { getUsers, getMessages } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

// Protect all chat routes
router.use(protect);

router.get('/users', getUsers);
router.get('/messages/:userId', getMessages);

module.exports = router;
