import { useState, useEffect } from 'react'
import DurationChart from '../components/DurationChart.jsx'
import ProgressChart from '../components/ProgressChart.jsx'
import VolumeChart from '../components/VolumeChart.jsx'
import WeeklyCountChart from '../components/WeeklyCountChart.jsx'
import Sidebar from '../components/Sidebar'
import api from '../api'
import { formatDate, startOfWeek } from '../utils'

function sessionVolume(session) {
  return session.exercises.reduce((sum, e) => sum + e.sets * e.reps * Number(e.weight || 0), 0)
}

function Charts() {
  const [sessions, setSessions] = useState([])
  const [selectedExercise, setSelectedExercise] = useState('')

  useEffect(() => {
    api.get('sessions/').then((response) => setSessions(response.data))
  }, [])

  const chartSessions = [...sessions].sort((a, b) => a.date.localeCompare(b.date))

  const exerciseNames = [...new Set(sessions.flatMap((s) => s.exercises.map((e) => e.name)))].sort()
  const effectiveExercise = selectedExercise || exerciseNames[0] || ''
  const progressEntries = chartSessions
    .flatMap((s) => s.exercises.filter((e) => e.name === effectiveExercise).map((e) => ({ date: s.date, weight: Number(e.weight) })))
    .filter((entry) => entry.weight > 0)

  const weekCounts = new Map()
  sessions.forEach((s) => {
    const key = startOfWeek(s.date).toISOString().slice(0, 10)
    weekCounts.set(key, (weekCounts.get(key) || 0) + 1)
  })
  const weekKeys = [...weekCounts.keys()].sort()

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main">
        <div className="container">
          <div className="panel">
            <p className="panel-title">Duration over time</p>
            <DurationChart
              dates={chartSessions.map((s) => s.date)}
              durations={chartSessions.map((s) => s.duration || 0)}
            />
          </div>

          {exerciseNames.length > 0 && (
            <div className="panel">
              <div className="panel-head">
                <p className="panel-title">Progress</p>
                <select value={effectiveExercise} onChange={(e) => setSelectedExercise(e.target.value)}>
                  {exerciseNames.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
              {progressEntries.length > 0 ? (
                <ProgressChart
                  dates={progressEntries.map((entry) => entry.date)}
                  weights={progressEntries.map((entry) => entry.weight)}
                />
              ) : (
                <p className="panel-empty">No weight recorded for this exercise yet.</p>
              )}
            </div>
          )}

          <div className="panel">
            <p className="panel-title">Volume per session</p>
            <VolumeChart
              dates={chartSessions.map((s) => s.date)}
              volumes={chartSessions.map((s) => sessionVolume(s))}
            />
          </div>

          <div className="panel">
            <p className="panel-title">Sessions per week</p>
            <WeeklyCountChart
              weeks={weekKeys.map((key) => formatDate(key))}
              counts={weekKeys.map((key) => weekCounts.get(key))}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default Charts
