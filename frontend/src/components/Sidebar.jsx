import { NavLink, useNavigate } from 'react-router-dom'

function Sidebar() {
  const navigate = useNavigate()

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
        <NavLink to="/profile" className={({ isActive }) => (isActive ? 'is-active' : '')}>
          Profile
        </NavLink>
      </nav>
      <button className="btn-ghost sidebar-logout" onClick={handleLogout}>Log out</button>
    </aside>
  )
}

export default Sidebar
