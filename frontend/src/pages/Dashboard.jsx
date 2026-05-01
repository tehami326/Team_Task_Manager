import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { CheckCircle, Clock, AlertTriangle, ListTodo } from 'lucide-react'

const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <div style={{
    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '12px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px'
  }}>
    <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={20} color={color} />
    </div>
    <div>
      <div style={{ fontSize: '28px', fontWeight: '700', color: '#fff', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>{label}</div>
    </div>
  </div>
)

const statusColors = { 'todo': '#6366f1', 'in-progress': '#f59e0b', 'completed': '#10b981' }
const priorityColors = { 'low': '#6b7280', 'medium': '#f59e0b', 'high': '#ef4444' }

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/tasks/dashboard').then(r => { setData(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>Loading...</div>
    </div>
  )

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#fff', margin: '0 0 6px', letterSpacing: '-0.5px' }}>
          Good day, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '14px', margin: 0 }}>Here's what's on your plate today</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
        <StatCard icon={ListTodo} label="Total Tasks" value={data?.total || 0} color="#818cf8" bg="rgba(99,102,241,0.1)" />
        <StatCard icon={CheckCircle} label="Completed" value={data?.completed || 0} color="#10b981" bg="rgba(16,185,129,0.1)" />
        <StatCard icon={Clock} label="In Progress" value={data?.inProgress || 0} color="#f59e0b" bg="rgba(245,158,11,0.1)" />
        <StatCard icon={AlertTriangle} label="Overdue" value={data?.overdue || 0} color="#ef4444" bg="rgba(239,68,68,0.1)" />
      </div>

      {/* Recent Tasks */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '12px', overflow: 'hidden'
      }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h2 style={{ fontSize: '15px', fontWeight: '600', color: '#fff', margin: 0 }}>My Tasks</h2>
        </div>
        {!data?.tasks?.length ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '14px' }}>
            No tasks assigned to you yet
          </div>
        ) : (
          data.tasks.slice(0, 8).map(task => (
            <div key={task._id} style={{
              padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.04)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '3px', height: '32px', borderRadius: '2px', background: priorityColors[task.priority] }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '500', color: '#fff' }}>{task.title}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{task.project?.name}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {task.dueDate && (
                  <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>
                    {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                )}
                <span style={{
                  fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px',
                  background: `${statusColors[task.status]}20`, color: statusColors[task.status],
                  textTransform: 'capitalize'
                }}>
                  {task.status.replace('-', ' ')}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}