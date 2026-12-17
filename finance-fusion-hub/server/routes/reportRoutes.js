const express = require('express');
const { getReportsOverview } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getReportsOverview);

module.exports = router;
