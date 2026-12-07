import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import api from '../api'
import { SIDEBAR_REFRESH } from '../events'
import { startOfWeek } from '../utils'

function Sidebar() {
  const navigate = useNavigate()
  const [weeklyTarget, setWeeklyTarget] = useState(null)
  const [sessionsThisWeek, setSessionsThisWeek] = useState(0)
  const [stats, setStats] = useState({ sessions: 0, minutes: 0, exercises: 0, completed: 0 })

  useEffect(() => {
    const loadGoal = () => {
      api.get('profile/').then((response) => setWeeklyTarget(response.data.weekly_target))
      api.get('sessions/').then((response) => {
        const sessions = response.data
        const weekStart = startOfWeek(new Date())
        setSessionsThisWeek(sessions.filter((s) => new Date(s.date) >= weekStart).length)
        setStats({
          sessions: sessions.length,
          minutes: sessions.reduce((sum, s) => sum + (s.duration || 0), 0),
          exercises: sessions.reduce((sum, s) => sum + s.exercises.length, 0),
          completed: sessions.filter((s) => s.completed).length,
        })
      })
    }

    loadGoal()
    window.addEventListener(SIDEBAR_REFRESH, loadGoal)
    return () => window.removeEventListener(SIDEBAR_REFRESH, loadGoal)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <div className="brand">TRAINING<span>TRACKER</span></div>
      <nav className="sidebar-nav">
        <NavLink to="/sessions" className={({ isActive }) => (isActive ? 'is-active' : '')}>
          Sessions
        </NavLink>
        <NavLink to="/charts" className={({ isActive }) => (isActive ? 'is-active' : '')}>
          Charts
        </NavLink>
        <NavLink to="/calendar" className={({ isActive }) => (isActive ? 'is-active' : '')}>
          Calendar
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => (isActive ? 'is-active' : '')}>
          Profile
        </NavLink>
      </nav>

      <section className="sidebar-stats">
        <div className="stat-tile">
          <span className="stat-value">{stats.sessions}</span>
          <span className="stat-label">Sessions</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{stats.minutes}</span>
          <span className="stat-label">Minutes</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{stats.exercises}</span>
          <span className="stat-label">Exercises</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{stats.completed}</span>
          <span className="stat-label">Completed</span>
        </div>
      </section>

      {weeklyTarget > 0 && (
        <div className="sidebar-goal">
          <span className="sidebar-goal-label">This week</span>
          <span className="sidebar-goal-value">{sessionsThisWeek} / {weeklyTarget}</span>
          <div className="sidebar-goal-bar">
            <div
              className="sidebar-goal-fill"
              style={{ width: `${Math.min(100, (sessionsThisWeek / weeklyTarget) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <button className="btn-ghost sidebar-logout" onClick={handleLogout}>Log out</button>
    </aside>
  )
}

export default Sidebar
