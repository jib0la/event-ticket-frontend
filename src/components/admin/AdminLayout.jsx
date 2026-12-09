import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AddEvent from '../AddEvent'
import DashboardOverview from './DashboardOverview'
import ManageEvents from '../ManageEvents'
import TicketVerification from './TicketVerification'
import './AdminLayout.css'

function AdminLayout() {
  const [activeSection, setActiveSection] = useState('Dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('adminToken')
    navigate('/admin', { replace: true })
  }

  function handleSectionChange(section) {
    setActiveSection(section)
    setMenuOpen(false)
  }

  function renderContent() {
    switch (activeSection) {
      case 'Add Event':
        return <AddEvent />

      case 'Manage Events':
        return <ManageEvents />

      case 'Verify Tickets':
        return <TicketVerification />

      case 'Dashboard':
        return (
          <DashboardOverview
            onViewAllEvents={() => handleSectionChange('Manage Events')}
          />
        )

      default:
        return <DashboardOverview />
    }
  }

  return (
    <div className="admin-layout">

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${menuOpen ? 'open' : ''}`}>
        <h2>Evently</h2>

        <nav>
          {['Dashboard', 'Add Event', 'Manage Events', 'Verify Tickets'].map(
            (section) => (
              <button
                key={section}
                className={activeSection === section ? 'active' : ''}
                onClick={() => handleSectionChange(section)}
              >
                {section}
              </button>
            )
          )}
        </nav>
      </aside>

      {/* Main Area */}
      <main className="admin-main">

        <header className="admin-header">

          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? '✕' : '☰'}
          </button>

          <h2>{activeSection}</h2>

          <button onClick={handleLogout}>Logout</button>

        </header>

        <section className="admin-content">
          {renderContent()}
        </section>

      </main>
    </div>
  )
}

export default AdminLayout