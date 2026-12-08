import { useEffect, useState } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'
import api from '../../services/api'

function TicketVerification() {
  const [ticketId, setTicketId] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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

  async function handleVerifyTicket(e) {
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
        'Ticket verification failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="ticket-verification-section">
      <h2>Ticket Verification</h2>

      <p>
        Scan a customer's QR code or enter their ticket ID
        to verify their entry.
      </p>

      <div className="scanner-card">
        <h2>Scan QR Code</h2>
        <div id="qr-reader"></div>
      </div>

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

      {error && (
        <div className="verification-error">
          {error}
        </div>
      )}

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
    </section>
  )
}

export default TicketVerification