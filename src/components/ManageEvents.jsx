import { useEffect, useState } from 'react'
import api from '../services/api'

function ManageEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editingEvent, setEditingEvent] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    location: '',
    price: '',
    description: '',
  })

  const [image, setImage] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [message, setMessage] = useState('')
  const [editError, setEditError] = useState('')

  useEffect(() => {
    fetchEvents()
  }, [])

  async function fetchEvents() {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/events')

      setEvents(response.data.data || [])
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load events.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(eventId) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this event?'
    )

    if (!confirmDelete) return

    try {
      const token = localStorage.getItem('adminToken')

      await api.delete(`/events/${eventId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setEvents((currentEvents) =>
        currentEvents.filter((event) => event._id !== eventId)
      )
    } catch (err) {
      alert(
        err.response?.data?.message || 'Failed to delete event.'
      )
    }
  }

  function handleEditClick(event) {
    setEditingEvent(event)

    setFormData({
      name: event.name || '',
      date: event.date ? new Date(event.date).toISOString().slice(0, 10) : '',
      location: event.location || '',
      price: event.price ?? '',
      description: event.description || '',
    })

    setImage(null)
    setMessage('')
    setEditError('')
  }

  function handleEditChange(e) {
    const { name, value } = e.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  function handleImageChange(e) {
    setImage(e.target.files[0] || null)
  }

  async function handleUpdate(e) {
    e.preventDefault()

    try {
      setUpdating(true)
      setMessage('')
      setEditError('')

      const token = localStorage.getItem('adminToken')

      if (!token) {
        throw new Error('Please log in again.')
      }

      const eventData = new FormData()

      eventData.append('name', formData.name)
      eventData.append('date', formData.date)
      eventData.append('location', formData.location)
      eventData.append('price', formData.price)
      eventData.append('description', formData.description)

      if (image) {
        eventData.append('image', image)
      }

      await api.put(`/events/${editingEvent._id}`, eventData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setMessage('Event updated successfully!')
      setEditingEvent(null)
      setImage(null)

      await fetchEvents()
    } catch (err) {
      setEditError(
        err.response?.data?.message ||
        err.message ||
        'Failed to update event.'
      )
    } finally {
      setUpdating(false)
    }
  }

  return (
    <section className="manage-events-section">
      <div className="manage-events-heading">
        <div>
          <h2>Manage Events</h2>
          <p>View and manage events published on Evently.</p>
        </div>

        <span>{events.length} Events</span>
      </div>

      {message && <p className="success-message">{message}</p>}

      {loading && <p>Loading events...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && events.length === 0 && (
        <p>No events found.</p>
      )}

      {!loading && !error && (
        <div className="manage-events-grid">
          {events.map((event) => (
            <div className="manage-event-card" key={event._id}>
              <div className="manage-event-image">
                {event.imageUrl ? (
                  <img src={event.imageUrl} alt={event.name} />
                ) : (
                  <div className="event-image-placeholder">
                    <span>🎟️</span>
                    <p>No image available</p>
                  </div>
                )}
              </div>

              <div className="manage-event-details">
                <h3>{event.name}</h3>

                <p className="manage-event-location">
                  📍 {event.location}
                </p>

                <p className="manage-event-date">
                  {new Date(event.date).toLocaleDateString()}
                </p>

                <div className="manage-event-footer">
                  <strong>
                    ₦{Number(event.price).toLocaleString()}
                  </strong>

                  <div className="event-actions">
                    <button
                      className="edit-event-btn"
                      onClick={() => handleEditClick(event)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-event-btn"
                      onClick={() => handleDelete(event._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingEvent && (
        <div className="edit-event-overlay">
          <div className="edit-event-modal">
            <h2>Edit Event</h2>
            <p>Update the event information below.</p>

            <form onSubmit={handleUpdate}>
              <input
                type="text"
                name="name"
                placeholder="Event name"
                value={formData.name}
                onChange={handleEditChange}
                required
              />

              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleEditChange}
                required
              />

              <input
                type="text"
                name="location"
                placeholder="Event location"
                value={formData.location}
                onChange={handleEditChange}
                required
              />

              <input
                type="number"
                name="price"
                placeholder="Ticket price"
                value={formData.price}
                onChange={handleEditChange}
                min="0"
                required
              />

              <textarea
                name="description"
                placeholder="Event description"
                value={formData.description}
                onChange={handleEditChange}
                required
              />

              <label htmlFor="edit-event-image">
                Change Event Image (optional)
              </label>

              <input
                type="file"
                id="edit-event-image"
                accept="image/*"
                onChange={handleImageChange}
              />

              {image && <p>Selected image: {image.name}</p>}

              {editError && (
                <p className="error-message">{editError}</p>
              )}

              <div className="edit-event-actions">
                <button
                  type="button"
                  className="cancel-edit-btn"
                  onClick={() => setEditingEvent(null)}
                  disabled={updating}
                >
                  Cancel
                </button>

                <button type="submit" disabled={updating}>
                  {updating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default ManageEvents