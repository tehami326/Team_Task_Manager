import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { Plus, X, Trash2, UserPlus } from 'lucide-react'

const statusColors = { 'todo': '#6366f1', 'in-progress': '#f59e0b', 'completed': '#10b981' }
const priorityColors = { 'low': '#6b7280', 'medium': '#f59e0b', 'high': '#ef4444' }

export default function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showMemberModal, setShowMemberModal] = useState(false)
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', assignee: '' })
  const [memberForm, setMemberForm] = useState({ userId: '', role: 'member' })
  const [loading, setLoading] = useState(false)
  const [activeStatus, setActiveStatus] = useState('all')

  const fetchProject = () => api.get(`/projects/${id}`).then(r => setProject(r.data))
  const fetchTasks = () => api.get(`/tasks/project/${id}`).then(r => setTasks(r.data))

  useEffect(() => { fetchProject(); fetchTasks() }, [id])

  const isAdmin = project?.members?.some(m => m.user?._id === user?.id && m.role === 'admin')

  const handleCreateTask = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post(`/tasks/project/${id}`, taskForm)
      setShowTaskModal(false)
      setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assignee: '' })
      fetchTasks()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed')
    } finally { setLoading(false) }
  }

  const handleAddMember = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post(`/projects/${id}/members`, memberForm)
      setShowMemberModal(false)
      setMemberForm({ userId: '', role: 'member' })
      fetchProject()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add member')
    } finally { setLoading(false) }
  }

  const handleUpdateTask = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status })
    fetchTasks()
  }

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return
    await api.delete(`/tasks/${taskId}`)
    fetchTasks()
  }

  const filtered = activeStatus === 'all' ? tasks : tasks.filter(t => t.status === activeStatus)

  if (!project) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>Loading...</div>
    </div>
  )

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#fff', margin: '0 0 6px', letterSpacing: '-0.5px' }}>{project.name}</h1>
            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '14px', margin: 0 }}>{project.description}</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {isAdmin && (
              <button onClick={() => setShowMemberModal(true)} style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '9px 16px', borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.7)', fontSize: '13px', cursor: 'pointer'
              }}>
                <UserPlus size={15} /> Add Member
              </button>
            )}
            <button onClick={() => setShowTaskModal(true)} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '9px 16px', borderRadius: '8px', border: 'none',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer'
            }}>
              <Plus size={15} /> Add Task
            </button>
          </div>
        </div>

        {/* Members */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px' }}>
          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>Team:</span>
          {project.members?.map(m => (
            <div key={m._id} title={`${m.user?.name} (${m.role})`} style={{
              width: '28px', height: '28px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px', fontWeight: '700', color: 'white',
              border: '2px solid #080810'
            }}>
              {m.user?.name?.charAt(0).toUpperCase()}
            </div>
          ))}
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '4px', width: 'fit-content' }}>
        {['all', 'todo', 'in-progress', 'completed'].map(s => (
          <button key={s} onClick={() => setActiveStatus(s)} style={{
            padding: '6px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer',
            fontSize: '13px', fontWeight: '500', textTransform: 'capitalize',
            background: activeStatus === s ? 'rgba(99,102,241,0.2)' : 'transparent',
            color: activeStatus === s ? '#818cf8' : 'rgba(255,255,255,0.4)',
            transition: 'all 0.2s'
          }}>
            {s === 'all' ? `All (${tasks.length})` : s.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Tasks */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {!filtered.length ? (
          <div style={{
            textAlign: 'center', padding: '60px',
            background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px'
          }}>
            <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '14px', margin: 0 }}>No tasks here yet</p>
          </div>
        ) : filtered.map(task => (
          <div key={task._id} style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '10px', padding: '16px 20px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            transition: 'all 0.2s'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
              <div style={{ width: '3px', height: '36px', borderRadius: '2px', background: priorityColors[task.priority], flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#fff', marginBottom: '3px' }}>{task.title}</div>
                {task.assignee && (
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>→ {task.assignee.name}</div>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {task.dueDate && (
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.25)' }}>
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}
              <select
                value={task.status}
                onChange={e => handleUpdateTask(task._id, e.target.value)}
                style={{
                  padding: '4px 10px', borderRadius: '6px', border: 'none',
                  background: `${statusColors[task.status]}20`, color: statusColors[task.status],
                  fontSize: '12px', fontWeight: '600', cursor: 'pointer', outline: 'none'
                }}
              >
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              {isAdmin && (
                <button onClick={() => handleDeleteTask(task._id)} style={{
                  background: 'none', border: 'none', color: 'rgba(239,68,68,0.5)',
                  cursor: 'pointer', padding: '4px', borderRadius: '4px'
                }}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{
            background: '#0d0d1a', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '480px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#fff', margin: 0 }}>New Task</h2>
              <button onClick={() => setShowTaskModal(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateTask}>
              {[
                { label: 'Title', key: 'title', type: 'text', placeholder: 'Task title' },
                { label: 'Description', key: 'description', type: 'text', placeholder: 'Optional description' },
                { label: 'Due Date', key: 'dueDate', type: 'date', placeholder: '' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key} style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>{label}</label>
                  <input type={type} placeholder={placeholder} value={taskForm[key]}
                    onChange={e => setTaskForm({ ...taskForm, [key]: e.target.value })}
                    required={key === 'title'}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: '8px',
                      background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                      color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box', colorScheme: 'dark'
                    }} />
                </div>
              ))}

              {/* Assignee Dropdown */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>Assignee</label>
                <select
                  value={taskForm.assignee}
                  onChange={e => setTaskForm({ ...taskForm, assignee: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box'
                  }}
                >
                  <option value="" style={{ background: '#0d0d1a' }}>Unassigned</option>
                  {project?.members?.map(m => (
                    <option key={m.user?._id} value={m.user?._id} style={{ background: '#0d0d1a' }}>
                      {m.user?.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>Priority</label>
                <select value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box'
                  }}>
                  <option value="low" style={{ background: '#0d0d1a' }}>Low</option>
                  <option value="medium" style={{ background: '#0d0d1a' }}>Medium</option>
                  <option value="high" style={{ background: '#0d0d1a' }}>High</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowTaskModal(false)} style={{
                  flex: 1, padding: '11px', borderRadius: '8px',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.6)', fontSize: '14px', cursor: 'pointer'
                }}>Cancel</button>
                <button type="submit" disabled={loading} style={{
                  flex: 1, padding: '11px', borderRadius: '8px', border: 'none',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                }}>{loading ? 'Creating...' : 'Create Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{
            background: '#0d0d1a', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '440px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#fff', margin: 0 }}>Add Member</h2>
              <button onClick={() => setShowMemberModal(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddMember}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>User ID</label>
                <input
                  type="text" placeholder="Paste user's ID here"
                  value={memberForm.userId}
                  onChange={e => setMemberForm({ ...memberForm, userId: e.target.value })}
                  required
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box'
                  }}
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>Role</label>
                <select value={memberForm.role} onChange={e => setMemberForm({ ...memberForm, role: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box'
                  }}>
                  <option value="member" style={{ background: '#0d0d1a' }}>Member</option>
                  <option value="admin" style={{ background: '#0d0d1a' }}>Admin</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowMemberModal(false)} style={{
                  flex: 1, padding: '11px', borderRadius: '8px',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.6)', fontSize: '14px', cursor: 'pointer'
                }}>Cancel</button>
                <button type="submit" disabled={loading} style={{
                  flex: 1, padding: '11px', borderRadius: '8px', border: 'none',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                }}>{loading ? 'Adding...' : 'Add Member'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}