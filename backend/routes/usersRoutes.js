const express = require('express');
const router = express.Router();
const controller = require('../controllers/userController');

// Public: return list of teachers (students shouldn't need auth to view teachers list)
router.get('/teachers', controller.listTeachersForAll);

module.exports = router;
