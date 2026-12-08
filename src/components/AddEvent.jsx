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

  const [image, setImage] = useState(null)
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

  function handleImageChange(e) {
    const selectedImage = e.target.files[0]

    setImage(selectedImage || null)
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

      if (!image) {
        throw new Error('Please select an event image.')
      }

      // Create FormData to send text and image together.
      const eventData = new FormData()

      eventData.append('name', formData.name)
      eventData.append('date', formData.date)
      eventData.append('location', formData.location)
      eventData.append('price', formData.price)
      eventData.append('description', formData.description)
      eventData.append('image', image)

      await api.post('/events', eventData, {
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

      setImage(null)

      e.target.reset()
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

        <label htmlFor="event-image">Upload Event Image</label>

        <input
          type="file"
          id="event-image"
          name="image"
          accept="image/*"
          onChange={handleImageChange}
          required
        />

        {image && (
          <p>Selected image: {image.name}</p>
        )}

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