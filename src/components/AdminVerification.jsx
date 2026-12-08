import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5QrcodeScanner } from 'html5-qrcode'
import AddEvent from './AddEvent'
import ManageEvents from './ManageEvents'
import api from '../services/api'

function AdminVerification() {
  const navigate = useNavigate()

  const [ticketId, setTicketId] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Start QR scanner
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      },
      false
    )

    scanner.render(
      (decodedText) => {
        const ticketIdFromUrl = decodedText.split('/').pop()

        setTicketId(ticketIdFromUrl)

        scanner.clear().catch(() => {})
      },
      () => {}
    )

    return () => {
      scanner.clear().catch(() => {})
    }
  }, [])

  // Admin logout
  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    navigate('/admin', { replace: true })
  }

  // Verify ticket using the backend
  const handleVerifyTicket = async (e) => {
    e.preventDefault()

    if (!ticketId.trim()) {
      setError('Please enter a ticket ID or scan a QR code.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setResult(null)

      const token = localStorage.getItem('adminToken')

      if (!token) {
        throw new Error('Admin session expired. Please log in again.')
      }

      const response = await api.get(
        `/tickets/verify/${encodeURIComponent(ticketId.trim())}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setResult(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Ticket verification failed. Please check the ticket ID.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="verification-section">
      <div className="verification-container">

        {/* Admin Header */}
        <div className="verification-header">
          <div>
            <span className="verification-tag">EVENTLY ADMIN</span>
            <h1>Admin Dashboard</h1>
          </div>

          <button
            type="button"
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        {/* Ticket Verification */}
        <div className="ticket-verification-section">
          <h2>Ticket Verification</h2>

          <p>
            Scan a customer's QR code or enter their ticket ID
            to verify their entry.
          </p>

          {/* QR Scanner */}
          <div className="scanner-card">
            <h2>Scan QR Code</h2>
            <div id="qr-reader"></div>
          </div>

          {/* Manual Ticket Verification */}
          <div className="manual-verification">
            <h2>Enter Ticket ID</h2>

            <form onSubmit={handleVerifyTicket}>
              <input
                type="text"
                placeholder="Enter ticket ID"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
              />

              <button type="submit" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify Ticket'}
              </button>
            </form>
          </div>

          {/* Verification Error */}
          {error && (
            <div className="verification-error">
              {error}
            </div>
          )}

          {/* Verification Result */}
          {result && (
            <div className="verification-result">
              <div className="verification-success-header">
                <span className="verification-check">✓</span>

                <div>
                  <h2>Valid Ticket</h2>
                  <p>Ticket successfully verified.</p>
                </div>
              </div>

              <div className="verification-details">
                <div>
                  <span>Attendee Email</span>
                  <strong>{result.data?.email || 'N/A'}</strong>
                </div>

                <div>
                  <span>Event Name</span>
                  <strong>{result.data?.eventName || 'N/A'}</strong>
                </div>

                <div>
                  <span>Ticket ID</span>
                  <strong>{result.data?.ticketId || 'N/A'}</strong>
                </div>

                <div>
                  <span>Payment Date</span>
                  <strong>
                    {result.data?.paidAt
                      ? new Date(result.data.paidAt).toLocaleString()
                      : 'N/A'}
                  </strong>
                </div>

                <div>
                  <span>Entry Status</span>
                  <strong className="ticket-used">
                    {result.data?.isUsed ? 'Already Used' : 'Not Used'}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Add New Event */}
        <AddEvent />

        {/* Manage Existing Events */}
        <ManageEvents />

      </div>
    </section>
  )
}

export default AdminVerification