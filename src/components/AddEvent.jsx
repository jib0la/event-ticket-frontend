import { useState } from 'react'
import api from '../services/api'

function AddEvent() {
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    location: '',
    price: '',
    description: '',
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function handleChange(e) {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    try {
      setLoading(true)
      setMessage('')
      setError('')

      const token = localStorage.getItem('adminToken')

      if (!token) {
        throw new Error('Please log in again.')
      }

      await api.post('/events', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setMessage('Event added successfully!')

      setFormData({
        name: '',
        date: '',
        location: '',
        price: '',
        description: '',
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to add event.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="add-event-section">
      <h2>Add New Event</h2>
      <p>Fill in the details below to publish a new event.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Event name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="location"
          placeholder="Event location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="price"
          placeholder="Ticket price"
          value={formData.price}
          onChange={handleChange}
          min="0"
          required
        />

        <textarea
          name="description"
          placeholder="Event description"
          value={formData.description}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Adding Event...' : 'Add Event'}
        </button>
      </form>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}
    </section>
  )
}

export default AddEvent