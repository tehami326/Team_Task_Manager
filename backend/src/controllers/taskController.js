const Task = require('../models/Task')
const Project = require('../models/Project')

const isProjectMember = (project, userId) =>
  project.members.some((m) => m.user.toString() === userId.toString())

const isProjectAdmin = (project, userId) =>
  project.members.some((m) => m.user.toString() === userId.toString() && m.role === 'admin')

// Create task
const createTask = async (req, res) => {
  try {
    const { title, description, priority, assignee, dueDate } = req.body
    const project = await Project.findById(req.params.projectId)
    if (!project) return res.status(404).json({ message: 'Project not found' })

    if (!isProjectMember(project, req.user._id))
      return res.status(403).json({ message: 'Not a member of this project' })

    const task = await Task.create({
      title,
      description,
      priority,
      assignee: assignee && assignee.trim() !== '' ? assignee : undefined,
      dueDate: dueDate || undefined,
      project: req.params.projectId,
      createdBy: req.user._id,
    })

    res.status(201).json(task)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get all tasks for a project
const getTasks = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId)
    if (!project) return res.status(404).json({ message: 'Project not found' })

    if (!isProjectMember(project, req.user._id))
      return res.status(403).json({ message: 'Not a member of this project' })

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')

    res.json(tasks)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Update task
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
    if (!task) return res.status(404).json({ message: 'Task not found' })

    const project = await Project.findById(task.project)
    if (!isProjectMember(project, req.user._id))
      return res.status(403).json({ message: 'Not a member of this project' })

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignee', 'name email')

    res.json(updated)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Delete task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
    if (!task) return res.status(404).json({ message: 'Task not found' })

    const project = await Project.findById(task.project)
    if (!isProjectAdmin(project, req.user._id))
      return res.status(403).json({ message: 'Only admins can delete tasks' })

    await task.deleteOne()
    res.json({ message: 'Task deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get dashboard stats
const getDashboard = async (req, res) => {
  try {
    const tasks = await Task.find({ assignee: req.user._id })
      .populate('project', 'name')

    const total = tasks.length
    const completed = tasks.filter(t => t.status === 'completed').length
    const inProgress = tasks.filter(t => t.status === 'in-progress').length
    const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed').length

    res.json({ total, completed, inProgress, overdue, tasks })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { createTask, getTasks, updateTask, deleteTask, getDashboard }