import { useState, useEffect, useMemo } from 'react'
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { fr } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import Sidebar from '../components/Sidebar'
import api from '../api'

const locales = { fr }

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date) => startOfWeek(date, { locale: fr }),
  getDay,
  locales,
})

function CalendarPage() {
  const [sessions, setSessions] = useState([])
  const [currentDate, setCurrentDate] = useState(new Date())

  useEffect(() => {
    api.get('sessions/').then((response) => setSessions(response.data))
  }, [])

  const events = useMemo(() => sessions.map((session) => {
    const [year, month, day] = session.date.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return {
      title: session.title,
      start: date,
      end: date,
      allDay: true,
      resource: session,
    }
  }), [sessions])

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main">
        <div className="container">
          <div className="panel calendar-panel">
            <p className="panel-title">Training calendar</p>
            <BigCalendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              views={['month']}
              date={currentDate}
              onNavigate={setCurrentDate}
              style={{ height: 600 }}
              eventPropGetter={(event) => ({
                className: event.resource.completed ? 'rbc-event-done' : '',
              })}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default CalendarPage
