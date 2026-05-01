const Project = require('../models/Project')

// Create project
const createProject = async (req, res) => {
  try {
    const { name, description, deadline } = req.body

    const project = await Project.create({
      name,
      description,
      deadline,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }],
    })

    res.status(201).json(project)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get all projects for logged in user
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      'members.user': req.user._id,
    }).populate('owner', 'name email')

    res.json(projects)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get single project
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members.user', 'name email role')

    if (!project) return res.status(404).json({ message: 'Project not found' })

    const isMember = project.members.some(
      (m) => m.user._id.toString() === req.user._id.toString()
    )
    if (!isMember) return res.status(403).json({ message: 'Not a member of this project' })

    res.json(project)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Update project
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
    if (!project) return res.status(404).json({ message: 'Project not found' })

    const isAdmin = project.members.some(
      (m) => m.user.toString() === req.user._id.toString() && m.role === 'admin'
    )
    if (!isAdmin) return res.status(403).json({ message: 'Only admins can update project' })

    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json(updated)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Delete project
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
    if (!project) return res.status(404).json({ message: 'Project not found' })

    if (project.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only owner can delete project' })

    await project.deleteOne()
    res.json({ message: 'Project deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Add member to project
const addMember = async (req, res) => {
  try {
    const { userId, role } = req.body
    const project = await Project.findById(req.params.id)
    if (!project) return res.status(404).json({ message: 'Project not found' })

    const isAdmin = project.members.some(
      (m) => m.user.toString() === req.user._id.toString() && m.role === 'admin'
    )
    if (!isAdmin) return res.status(403).json({ message: 'Only admins can add members' })

    const alreadyMember = project.members.some(
      (m) => m.user.toString() === userId
    )
    if (alreadyMember) return res.status(400).json({ message: 'User already a member' })

    project.members.push({ user: userId, role: role || 'member' })
    await project.save()

    res.json(project)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { createProject, getProjects, getProject, updateProject, deleteProject, addMember }