const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/authMiddleware')
const { createTask, getTasks, updateTask, deleteTask, getDashboard } = require('../controllers/taskController')

router.use(protect)

router.get('/dashboard', getDashboard)
router.get('/project/:projectId', getTasks)
router.post('/project/:projectId', createTask)
router.put('/:id', updateTask)
router.delete('/:id', deleteTask)

module.exports = router