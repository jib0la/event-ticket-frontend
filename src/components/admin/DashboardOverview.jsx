import { useEffect, useState } from 'react'
import api from '../../services/api'

function DashboardOverview({ onViewAllEvents }) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await api.get('/events')
        setEvents(response.data.data || [])
      } catch (err) {
        setError('Failed to load dashboard statistics.')
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const upcomingEvents = events.filter((event) => {
    return new Date(event.date) >= today
  })

  const pastEvents = events.filter((event) => {
    return new Date(event.date) < today
  })

  if (loading) return <p>Loading dashboard...</p>

  if (error) return <p>{error}</p>

  return (
    <div className="dashboard-overview">
      <div className="dashboard-welcome">
        <h1>Welcome to Evently Admin</h1>
        <p>Here's an overview of your events.</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Events</h3>
          <p>{events.length}</p>
        </div>

        <div className="stat-card">
          <h3>Upcoming Events</h3>
          <p>{upcomingEvents.length}</p>
        </div>

        <div className="stat-card">
          <h3>Past Events</h3>
          <p>{pastEvents.length}</p>
        </div>
      </div>

      <div className="recent-events">
       <div className="recent-events-header">
  <h2>Recent Events</h2>

  <button onClick={onViewAllEvents}>
    View All Events
  </button>
</div>

        {events.slice(0, 5).map((event) => (
          <div className="recent-event-card" key={event._id}>
           <div className="recent-event-info">
  {event.imageUrl && (
    <img
      src={event.imageUrl}
      alt={event.name}
      className="recent-event-image"
    />
  )}

  <div>
    <h3>{event.name}</h3>
    <p>{event.location}</p>
  </div>
</div>

            <div>
              <p>{new Date(event.date).toLocaleDateString()}</p>
              <strong>
                ₦{Number(event.price).toLocaleString()}
              </strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DashboardOverview