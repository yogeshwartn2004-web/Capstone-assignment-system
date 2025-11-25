const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const controller = require('../controllers/adminController');

// One-time bootstrap (unprotected) to create an initial admin from env vars
router.post('/bootstrap', controller.bootstrapAdmin);

// All other routes protected and admin-only
router.use(protect, adminOnly);

router.get('/teachers', controller.listTeachers);
router.post('/teachers', controller.createTeacher);
router.put('/teachers/:id', controller.updateTeacher);
router.delete('/teachers/:id', controller.deleteTeacher);

module.exports = router;
