const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload'); // path might be ../middleware/upload.js
const assignmentController = require('../controllers/assignmentController');

// simple test endpoints
router.get('/', assignmentController.getAllAssignments);
router.get('/teacher', assignmentController.getTeacherAssignments);

// create with single file field 'attachment' (adjust name if frontend uses 'file' or 'document')
router.post('/create', upload.single('attachment'), assignmentController.createAssignment);

module.exports = router;
