import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import './App.css'
import AdminLogin from './components/AdminLogin'
import AdminVerification from './components/AdminVerification'
import api from './services/api'

const demoEvents = [
  {
    _id: 'demo-1',
    name: 'NSNV Concert',
    date: '2026-12-05',
    location: 'Lagos',
    price: 10000,
    description: 'An unforgettable live music experience.',
  },
  {
    _id: 'demo-2',
    name: 'New Year Rave',
    date: '2026-12-31',
    location: 'Lagos',
    price: 50000,
    description: 'Celebrate the new year with music and entertainment.',
  },
  {
    _id: 'demo-3',
    name: 'Amapiano Music Festival',
    date: '2027-08-10',
    location: 'Tafawa Balewa Square, Lagos',
    price: 5000,
    description: 'Experience the best of Amapiano music.',
  },
]

function HomePage() {
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [ticketQuantity, setTicketQuantity] = useState(1)
  const [showCheckout, setShowCheckout] = useState(false)

  const [customerDetails, setCustomerDetails] = useState({
    fullName: '',
    email: '',
    phone: '',
  })

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isPaying, setIsPaying] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events')
        setEvents(response.data.data || [])
      } catch (err) {
        console.error('Error fetching events:', err)
        setEvents(demoEvents)
        setError('Preview mode: showing sample events while we reconnect.')
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(price ?? 0)
  }

  const formatDate = (date) => {
    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return date || 'Date to be announced'
    }

    return parsedDate.toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const handleCustomerChange = (e) => {
    const { name, value } = e.target

    setCustomerDetails((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault()
    setPaymentError('')

    if (ticketQuantity !== 1) {
      setPaymentError(
        'Multiple tickets are not supported by the payment API yet. Please select one ticket.'
      )
      return
    }

    if (!selectedEvent?._id) {
      setPaymentError('Unable to identify this event. Please try again.')
      return
    }

    try {
      setIsPaying(true)

      const response = await api.post('/payment/initialize', {
        email: customerDetails.email,
        eventId: selectedEvent._id,
      })

      const paymentUrl = response.data.data?.authorization_url

      if (!paymentUrl) {
        throw new Error('Payment link was not returned by the server.')
      }

      window.location.href = paymentUrl
    } catch (err) {
      console.error('Payment initialization failed:', err)

      setPaymentError(
        err.response?.data?.message ||
        err.message ||
        'Unable to initialize payment. Please try again.'
      )

      setIsPaying(false)
    }
  }

  const closeModal = () => {
    setSelectedEvent(null)
    setShowCheckout(false)
    setPaymentError('')
    setIsPaying(false)
  }

  return (
    <div className="app">

      {/* Navigation */}
      {/* Navigation */}
<nav className="navbar">
  <a className="logo" href="/" onClick={() => setMenuOpen(false)}>
    Event<span>ly.</span>
  </a>

  <button
    className="menu-toggle"
    onClick={() => setMenuOpen(!menuOpen)}
    aria-label="Toggle navigation menu"
    aria-expanded={menuOpen}
  >
    {menuOpen ? '✕' : '☰'}
  </button>

  <div className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}>
    <a href="/" onClick={() => setMenuOpen(false)}>
      Home
    </a>

    <a href="#events" onClick={() => setMenuOpen(false)}>
      Explore Events
    </a>

    <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
      How It Works
    </a>

    <a href="#about" onClick={() => setMenuOpen(false)}>
      About Us
    </a>
  </div>
</nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR NEXT EXPERIENCE STARTS HERE
          </span>

          <h1>
            Discover Events.
            <br />
            <span>Make Memories.</span>
          </h1>

          <p>
            Find exciting events happening around you.
            Discover new experiences and book your tickets
            in just a few clicks.
          </p>

          <div className="hero-buttons">
            <a href="#events" className="explore-btn">
              Explore Events →
            </a>

            <a href="#how-it-works" className="how-btn">
              How It Works
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <h3>500+</h3>
              <span>Events</span>
            </div>

            <div>
              <h3>10K+</h3>
              <span>Happy Attendees</span>
            </div>

            <div>
              <h3>50+</h3>
              <span>Organizers</span>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <div className="image-overlay">
            <span>UPCOMING EXPERIENCE</span>
            <h2>Make Every Moment Count.</h2>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="events-section" id="events">
        <div className="section-heading">
          <div>
            <span className="section-tag">
              DON'T MISS OUT
            </span>

            <h2>Featured Events</h2>

            <p>Discover experiences worth remembering.</p>
          </div>

          <a href="#events" className="view-all">
            Explore all events →
          </a>
        </div>

        {loading && (
          <p className="event-message">Loading events...</p>
        )}

        {!loading && error && (
          <p className="event-message">{error}</p>
        )}

        {!loading && events.length === 0 && !error && (
          <p className="event-message">
            No events available at the moment. Check back soon!
          </p>
        )}

        {!loading && events.length > 0 && (
          <div className="events-grid">
            {events.slice(0, 3).map((event) => (
              <article
                className="event-card"
                key={event._id || event.id}
              >
                <div className="event-card-image">
                  <span className="event-date">
                    {formatDate(event.date)}
                  </span>

                  <span className="event-image-label">
                    EVENTLY EXPERIENCE
                  </span>
                </div>

                <div className="event-card-content">
                  <h3>{event.name}</h3>

                  <p className="event-location">
                    📍 {event.location}
                  </p>

                  <p className="event-description">
                    {event.description}
                  </p>

                  <div className="event-card-bottom">
                    <strong>{formatPrice(event.price)}</strong>

                    <button
                      className="book-btn"
                      onClick={() => {
                        setSelectedEvent(event)
                        setTicketQuantity(1)
                        setShowCheckout(false)
                        setPaymentError('')
                      }}
                    >
                      Get Ticket →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-heading">
          <div>
            <span className="section-tag">THREE SIMPLE STEPS</span>
            <h2>How It Works</h2>
            <p>Getting your next event ticket has never been easier.</p>
          </div>
        </div>

        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Discover Events</h3>
            <p>
              Browse exciting events and find the perfect experience
              for you.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <h3>Book Your Ticket</h3>
            <p>
              Choose your preferred event, select your ticket and
              enter your details.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Make Payment</h3>
            <p>
              Complete your payment securely and receive your ticket
              confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section className="about-section" id="about">
        <div className="about-content">
          <span className="section-tag">ABOUT EVENTLY</span>

          <h2>Making Every Event an Experience to Remember.</h2>

          <p>
            Evently makes discovering and booking events simple.
            Whether you are looking for concerts, festivals or
            exciting social gatherings, we help you find experiences
            worth being part of.
          </p>

          <p>
            From discovering an event to completing your booking,
            our goal is to make the process smooth, convenient and
            enjoyable.
          </p>

          <a href="#events" className="explore-btn">
            Find Your Next Event →
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <a className="logo" href="/">
              Event<span>ly.</span>
            </a>

            <p>
              Discover exciting events. Book your tickets.
              Make unforgettable memories.
            </p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="/">Home</a>
            <a href="#events">Explore Events</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About Us</a>
          </div>

          <div className="footer-links">
            <h3>Get Started</h3>
            <a href="#events">Find Events</a>
            <a href="#how-it-works">How to Book</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Evently. All rights reserved.</p>
          <p>Made for unforgettable experiences.</p>
        </div>
      </footer>

      {/* Booking Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="event-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={closeModal}
              aria-label="Close modal"
            >
              ×
            </button>

            {!showCheckout ? (
              <>
                <span className="modal-tag">EVENT DETAILS</span>

                <h2>{selectedEvent.name}</h2>

                <p className="modal-description">
                  {selectedEvent.description}
                </p>

                <div className="modal-info">
                  <div>
                    <span>Date</span>
                    <strong>{formatDate(selectedEvent.date)}</strong>
                  </div>

                  <div>
                    <span>Location</span>
                    <strong>{selectedEvent.location}</strong>
                  </div>

                  <div>
                    <span>Price per ticket</span>
                    <strong>{formatPrice(selectedEvent.price)}</strong>
                  </div>
                </div>

                <div className="ticket-quantity">
                  <div>
                    <h3>Select Tickets</h3>
                    <p>Choose how many tickets you need.</p>
                  </div>

                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        setTicketQuantity((previous) =>
                          Math.max(1, previous - 1)
                        )
                      }
                      disabled={ticketQuantity <= 1}
                      aria-label="Decrease ticket quantity"
                    >
                      −
                    </button>

                    <span>{ticketQuantity}</span>

                    <button
                      onClick={() =>
                        setTicketQuantity((previous) =>
                          Math.min(10, previous + 1)
                        )
                      }
                      disabled={ticketQuantity >= 10}
                      aria-label="Increase ticket quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="booking-total">
                  <span>Total Amount</span>

                  <strong>
                    {formatPrice(selectedEvent.price * ticketQuantity)}
                  </strong>
                </div>

                <button
                  className="modal-book-btn"
                  onClick={() => setShowCheckout(true)}
                >
                  Proceed to Booking →
                </button>
              </>
            ) : (
              <>
                <span className="modal-tag">SECURE CHECKOUT</span>

                <h2>Complete Your Booking</h2>

                <p className="modal-description">
                  Enter your details to continue with your ticket booking.
                </p>

                <div className="checkout-event-summary">
                  <h3>{selectedEvent.name}</h3>
                  <p>{formatDate(selectedEvent.date)}</p>
                  <p>{selectedEvent.location}</p>

                  <div className="checkout-summary-bottom">
                    <span>{ticketQuantity} ticket(s)</span>

                    <strong>
                      {formatPrice(selectedEvent.price * ticketQuantity)}
                    </strong>
                  </div>
                </div>

                <form
                  className="checkout-form"
                  onSubmit={handleCheckoutSubmit}
                >
                  <label htmlFor="fullName">Full Name</label>

                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={customerDetails.fullName}
                    onChange={handleCustomerChange}
                    required
                  />

                  <label htmlFor="email">Email Address</label>

                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={customerDetails.email}
                    onChange={handleCustomerChange}
                    required
                  />

                  <label htmlFor="phone">Phone Number</label>

                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={customerDetails.phone}
                    onChange={handleCustomerChange}
                    required
                  />

                  {paymentError && (
                    <p className="payment-error">
                      {paymentError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="modal-book-btn"
                    disabled={isPaying}
                  >
                    {isPaying
                      ? 'Connecting to Paystack...'
                      : 'Continue to Payment →'}
                  </button>
                </form>

                <button
                  className="back-to-event"
                  onClick={() => {
                    setShowCheckout(false)
                    setPaymentError('')
                  }}
                  disabled={isPaying}
                >
                  ← Back to event details
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function AdminLoginPage() {
  const navigate = useNavigate()

  return (
    <AdminLogin
      onLoginSuccess={() => navigate('/admin/verify', { replace: true })}
    />
  )
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('adminToken')

  if (!token) {
    return <Navigate to="/admin" replace />
  }

  return children
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/admin" element={<AdminLoginPage />} />

      <Route
        path="/admin/verify"
        element={
          <ProtectedRoute>
            <AdminVerification />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App