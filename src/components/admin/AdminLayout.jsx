import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AddEvent from '../AddEvent'
import DashboardOverview from './DashboardOverview'
import ManageEvents from '../ManageEvents'
import TicketVerification from './TicketVerification'
import './AdminLayout.css'

function AdminLayout() {
  const [activeSection, setActiveSection] = useState('Dashboard')
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('adminToken')
    navigate('/admin', { replace: true })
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
      onViewAllEvents={() => setActiveSection('Manage Events')}
    />
  )

default:
  return <DashboardOverview />
    }
  }

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <h2>Evently</h2>

        <nav>
          {['Dashboard', 'Add Event', 'Manage Events', 'Verify Tickets'].map(
            (section) => (
              <button
                key={section}
                className={activeSection === section ? 'active' : ''}
                onClick={() => setActiveSection(section)}
              >
                {section}
              </button>
            )
          )}
        </nav>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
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