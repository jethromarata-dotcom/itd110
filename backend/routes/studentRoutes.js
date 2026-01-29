const express = require('express');
const router = express.Router();
const {
    getStudents,
    getStudent,
    createStudent,
    updateStudent,
    deleteStudent,
    getStudentStats
} = require('../controllers/studentController');

// 1. Static specialized routes first
router.get('/stats', getStudentStats);

// 2. Collection routes
router.route('/')
    .get(getStudents)
    .post(createStudent);

// 3. Dynamic ID routes last
router.route('/:id')
    .get(getStudent)
    .put(updateStudent)
    .delete(deleteStudent);

module.exports = router;