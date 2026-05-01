import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { Plus, FolderKanban, Calendar, Users, X } from 'lucide-react'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', deadline: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const fetchProjects = () => api.get('/projects').then(r => setProjects(r.data))

  useEffect(() => { fetchProjects() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/projects', form)
      setShowModal(false)
      setForm({ name: '', description: '', deadline: '' })
      fetchProjects()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  const statusColors = { active: '#10b981', completed: '#6366f1', 'on-hold': '#f59e0b' }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#fff', margin: '0 0 6px', letterSpacing: '-0.5px' }}>Projects</h1>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '14px', margin: 0 }}>{projects.length} projects total</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 18px', borderRadius: '8px', border: 'none',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
        }}>
          <Plus size={16} /> New Project
        </button>
      </div>

      {/* Grid */}
      {!projects.length ? (
        <div style={{
          textAlign: 'center', padding: '80px',
          background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '12px'
        }}>
          <FolderKanban size={40} color="rgba(255,255,255,0.1)" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '14px' }}>No projects yet. Create your first one!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {projects.map(project => (
            <div key={project._id} onClick={() => navigate(`/projects/${project._id}`)} style={{
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '12px', padding: '24px', cursor: 'pointer',
              transition: 'all 0.2s', position: 'relative', overflow: 'hidden'
            }}
              onMouseEnter={e => { e.currentTarget.style.border = '1px solid rgba(99,102,241,0.3)'; e.currentTarget.style.background = 'rgba(99,102,241,0.05)' }}
              onMouseLeave={e => { e.currentTarget.style.border = '1px solid rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '10px',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <FolderKanban size={18} color="white" />
                </div>
                <span style={{
                  fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px',
                  background: `${statusColors[project.status]}20`, color: statusColors[project.status],
                  textTransform: 'capitalize'
                }}>
                  {project.status}
                </span>
              </div>

              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#fff', margin: '0 0 8px' }}>{project.name}</h3>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.35)', margin: '0 0 20px', lineHeight: '1.5' }}>
                {project.description || 'No description'}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>
                  <Users size={13} /> {project.members?.length} members
                </div>
                {project.deadline && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>
                    <Calendar size={13} /> {new Date(project.deadline).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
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
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#fff', margin: 0 }}>New Project</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              {[
                { label: 'Project Name', key: 'name', type: 'text', placeholder: 'e.g. Website Redesign' },
                { label: 'Description', key: 'description', type: 'text', placeholder: 'Brief description...' },
                { label: 'Deadline', key: 'deadline', type: 'date', placeholder: '' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key} style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>{label}</label>
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    required={key === 'name'}
                    style={{
                      width: '100%', padding: '11px 14px', borderRadius: '8px',
                      background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                      color: '#fff', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                      colorScheme: 'dark'
                    }}
                  />
                </div>
              ))}

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{
                  flex: 1, padding: '11px', borderRadius: '8px',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.6)', fontSize: '14px', cursor: 'pointer'
                }}>Cancel</button>
                <button type="submit" disabled={loading} style={{
                  flex: 1, padding: '11px', borderRadius: '8px', border: 'none',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
                }}>
                  {loading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}