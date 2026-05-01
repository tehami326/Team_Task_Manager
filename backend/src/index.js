const dotenv = require('dotenv')
dotenv.config()

const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')

connectDB()

const app = express()

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://team-task-manager-ashen.vercel.app/', // update this after Vercel gives you URL
    /\.vercel\.app$/  // allows ALL vercel.app subdomains
  ],
  credentials: true
}))
app.use(express.json())

const authRoutes = require('./routes/authRoutes')
app.use('/api/auth', authRoutes)

const projectRoutes = require('./routes/projectRoutes')
app.use('/api/projects', projectRoutes)

const taskRoutes = require('./routes/taskRoutes')
app.use('/api/tasks', taskRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'TaskFlow API is running' })
})

app.use((req, res, next) => {
  res.status(404).json({ message: 'Route not found' })
})

app.use((err, req, res, next) => {
  const statusCode = err.status || err.statusCode || 500
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : null,
  })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})