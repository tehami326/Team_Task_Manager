const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/authMiddleware')
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember,
} = require('../controllers/projectController')

router.use(protect) // all project routes require login

router.get('/', getProjects)
router.post('/', createProject)
router.get('/:id', getProject)
router.put('/:id', updateProject)
router.delete('/:id', deleteProject)
router.post('/:id/members', addMember)

module.exports = router