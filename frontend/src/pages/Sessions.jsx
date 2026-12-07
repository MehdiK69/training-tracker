import { useState, useEffect } from 'react'
import DurationChart from '../components/DurationChart.jsx'
import AddExerciseForm from '../components/AddExerciseForm'
import Sidebar from '../components/Sidebar'
import api from '../api'
import { formatDate, formatMonth } from '../utils'

function Sessions() {
  const [sessions, setSessions] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')
  const [duration, setDuration] = useState('')
  const [error, setError] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [toggledMonths, setToggledMonths] = useState(new Set())
  const totalDuration = sessions.reduce((sum, s) => sum + (s.duration || 0), 0)
  const totalExercises = sessions.reduce((sum, s) => sum + s.exercises.length, 0)
  const completedCount = sessions.filter((s) => s.completed).length

  const loadSessions = () => {
    api.get('sessions/').then((response) => setSessions(response.data))
  }

  useEffect(() => {
    loadSessions()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('sessions/', {
        title,
        description,
        date,
        duration: duration || null,
      })
      setTitle('')
      setDescription('')
      setDate('')
      setDuration('')
      setError('')
      loadSessions()
    } catch {
      setError('Could not create the session')
    }
  }

  const handleDelete = async (id) => {
    await api.delete(`sessions/${id}/`)
    loadSessions()
  }

  const handleToggleCompleted = async (session) => {
    await api.patch(`sessions/${session.id}/`, { completed: !session.completed })
    loadSessions()
  }

  const handleToggleFavorite = async (session) => {
    await api.patch(`sessions/${session.id}/`, { favorite: !session.favorite })
    loadSessions()
  }

  const handleDeleteExercise = async (id) => {
    await api.delete(`exercises/${id}/`)
    loadSessions()
  }

  const toggleMonth = (key) => {
    setToggledMonths((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  const visibleSessions = onlyFavorites ? sessions.filter((s) => s.favorite) : sessions
  const chartSessions = [...sessions].sort((a, b) => a.date.localeCompare(b.date))

  const sessionGroups = visibleSessions.reduce((groups, session) => {
    const key = session.date.slice(0, 7)
    const lastGroup = groups[groups.length - 1]
    if (lastGroup && lastGroup.key === key) {
      lastGroup.sessions.push(session)
    } else {
      groups.push({ key, label: formatMonth(session.date), sessions: [session] })
    }
    return groups
  }, [])

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main">
        <div className="container">
          <section className="stat-grid">
            <div className="stat-tile">
              <span className="stat-value">{sessions.length}</span>
              <span className="stat-label">Sessions</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{totalDuration}</span>
              <span className="stat-label">Minutes</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{totalExercises}</span>
              <span className="stat-label">Exercises</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{completedCount}</span>
              <span className="stat-label">Completed</span>
            </div>
          </section>

          <div className="panel">
            <p className="panel-title">Duration over time</p>
            <DurationChart
              dates={chartSessions.map((s) => s.date)}
              durations={chartSessions.map((s) => s.duration || 0)}
            />
          </div>

          <div className="panel">
            <p className="panel-title">New session</p>
            <form onSubmit={handleSubmit}>
              {error && <p className="error">{error}</p>}
              <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
              <div className="form-row">
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                <input type="number" placeholder="Duration (min)" value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
              <button type="submit" className="btn-primary">Add session</button>
            </form>
          </div>

          <label className="filter-toggle">
            <input
              type="checkbox"
              checked={onlyFavorites}
              onChange={(e) => setOnlyFavorites(e.target.checked)}
            />
            Favorites only
          </label>

          <div className="session-list">
            {sessionGroups.map((group, index) => {
              const isDefaultOpen = index === 0
              const isOpen = toggledMonths.has(group.key) ? !isDefaultOpen : isDefaultOpen

              return (
                <section key={group.key} className="month-card">
                  <button
                    type="button"
                    className="month-toggle"
                    onClick={() => toggleMonth(group.key)}
                    aria-expanded={isOpen}
                  >
                    <span className="month-label">{group.label}</span>
                    <span className="month-count">
                      {group.sessions.length} session{group.sessions.length > 1 ? 's' : ''}
                    </span>
                    <span className={`month-chevron ${isOpen ? 'is-open' : ''}`}>▾</span>
                  </button>

                  {isOpen && (
                    <div className="month-card-body">
                      {group.sessions.map((session) => (
                        <article key={session.id} className={`session-card ${session.completed ? 'is-done' : ''}`}>
                          <div className="session-bar" />
                          <div className="session-body">
                            <div className="session-head">
                              <h2>{session.title}</h2>
                              <div className="session-tags">
                                {session.completed && <span className="badge badge-done">Done</span>}
                                {session.favorite && <span className="badge badge-fav">Favorite</span>}
                              </div>
                            </div>
                            <div className="session-meta">
                              <span>{formatDate(session.date)}</span>
                              <span>{session.duration ? `${session.duration} min` : '—'}</span>
                            </div>
                            {session.description && <p className="session-desc">{session.description}</p>}

                            <ul className="exercises">
                              {session.exercises.map((exercise) => (
                                <li key={exercise.id}>
                                  <span className="exercise-name">{exercise.name}</span>
                                  <span className="exercise-load">
                                    {exercise.sets}x{exercise.reps}
                                    {exercise.weight > 0 && ` @ ${exercise.weight} kg`}
                                  </span>
                                  <button className="btn-outline-danger" onClick={() => handleDeleteExercise(exercise.id)}>Remove</button>
                                </li>
                              ))}
                            </ul>

                            <AddExerciseForm sessionId={session.id} onAdded={loadSessions} />

                            <div className="session-actions">
                              <button className="btn-outline-danger" onClick={() => handleDelete(session.id)}>Delete</button>
                              <button className="btn-outline" onClick={() => handleToggleCompleted(session)}>
                                {session.completed ? 'Mark as not done' : 'Mark as done'}
                              </button>
                              <button
                                className={`btn-outline-warning ${session.favorite ? 'is-active' : ''}`}
                                onClick={() => handleToggleFavorite(session)}
                              >
                                {session.favorite ? 'Remove from favorites' : 'Add to favorites'}
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Sessions
