import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  LayoutDashboard,
  Ticket,
  BarChart3,
  Users,
  Settings,
  Search,
  Bell,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  Truck,
  Activity,
  ArrowUpRight,
  Lock,
  Unlock,
  MoreHorizontal,
  Zap
} from 'lucide-react'
import { socket } from './socket'
import './App.css'

type TicketType = {
  id: number
  title: string
  customer: string
  priority: 'High' | 'Medium' | 'Low'
  status: 'Open' | 'In Progress' | 'Resolved'
  agent: string
  time: string
  locked: boolean
  lockedBy?: string
}

type LockData = {
  agentName: string
  socketId: string
}

const initialTickets: TicketType[] = [
  {
    id: 105,
    title: 'Shipment delayed - Dallas Route',
    customer: 'Michael Anderson',
    priority: 'High',
    status: 'In Progress',
    agent: 'James Wilson',
    time: '2 min ago',
    locked: false
  },
  {
    id: 106,
    title: 'Incorrect delivery address',
    customer: 'Sarah Johnson',
    priority: 'Medium',
    status: 'Open',
    agent: 'Unassigned',
    time: '8 min ago',
    locked: false
  },
  {
    id: 107,
    title: 'Damaged freight reported',
    customer: 'Robert Martinez',
    priority: 'High',
    status: 'Open',
    agent: 'Unassigned',
    time: '15 min ago',
    locked: false
  },
  {
    id: 108,
    title: 'Billing discrepancy',
    customer: 'Emily Davis',
    priority: 'Low',
    status: 'Resolved',
    agent: 'Olivia Smith',
    time: '32 min ago',
    locked: false
  },
  {
    id: 109,
    title: 'Driver assistance required',
    customer: 'Daniel Brown',
    priority: 'Medium',
    status: 'In Progress',
    agent: 'William Taylor',
    time: '45 min ago',
    locked: false
  }
]

function App() {
  const [tickets, setTickets] = useState<TicketType[]>(initialTickets)
  const [activeTab, setActiveTab] = useState('All Tickets')
  const [search, setSearch] = useState('')
  const [myAgent] = useState('Laibah Naushin')
  const [showNewTicket, setShowNewTicket] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newCustomer, setNewCustomer] = useState('')
  const [connected, setConnected] = useState(socket.connected)

  // Socket.IO real-time connection
  useEffect(() => {
    const handleConnect = () => {
      setConnected(true)
      socket.emit('join_dashboard', myAgent)
    }

    const handleDisconnect = () => {
      setConnected(false)
    }

    const handleCurrentLocks = (locks: Record<string, LockData>) => {
      setTickets(prev =>
        prev.map(ticket => {
          const lock = locks[ticket.id]

          return {
            ...ticket,
            locked: Boolean(lock),
            lockedBy: lock?.agentName
          }
        })
      )
    }

    const handleTicketLocked = (data: {
      ticketId: number
      agentName: string
    }) => {
      setTickets(prev =>
        prev.map(ticket =>
          ticket.id === data.ticketId
            ? {
                ...ticket,
                locked: true,
                lockedBy: data.agentName
              }
            : ticket
        )
      )
    }

    const handleTicketUnlocked = (data: { ticketId: number }) => {
      setTickets(prev =>
        prev.map(ticket =>
          ticket.id === data.ticketId
            ? {
                ...ticket,
                locked: false,
                lockedBy: undefined
              }
            : ticket
        )
      )
    }

    const handleLockRejected = (data: {
      ticketId: number
      message: string
    }) => {
      alert(data.message)
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('current_locks', handleCurrentLocks)
    socket.on('ticket_locked', handleTicketLocked)
    socket.on('ticket_unlocked', handleTicketUnlocked)
    socket.on('lock_rejected', handleLockRejected)

    if (socket.connected) {
      socket.emit('join_dashboard', myAgent)
      setConnected(true)
    } else {
      socket.connect()
    }

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('current_locks', handleCurrentLocks)
      socket.off('ticket_locked', handleTicketLocked)
      socket.off('ticket_unlocked', handleTicketUnlocked)
      socket.off('lock_rejected', handleLockRejected)
    }
  }, [myAgent])

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(search.toLowerCase()) ||
      ticket.customer.toLowerCase().includes(search.toLowerCase()) ||
      ticket.id.toString().includes(search)

    const matchesTab =
      activeTab === 'All Tickets' ||
      ticket.status === activeTab

    return matchesSearch && matchesTab
  })

  const openTickets = tickets.filter(t => t.status === 'Open').length
  const progressTickets = tickets.filter(t => t.status === 'In Progress').length
  const resolvedTickets = tickets.filter(t => t.status === 'Resolved').length

  // Request ticket lock from server
  const handleLock = (id: number) => {
    if (!connected) {
      alert('Connection lost. Please wait for reconnection.')
      return
    }

    socket.emit('lock_ticket', id)
  }

  // Release ticket lock
  const handleUnlock = (id: number) => {
    socket.emit('unlock_ticket', id)
  }

  const handleCreateTicket = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!newTitle.trim() || !newCustomer.trim()) return

    const newTicket: TicketType = {
      id: Math.max(0, ...tickets.map(t => t.id)) + 1,
      title: newTitle,
      customer: newCustomer,
      priority: 'Medium',
      status: 'Open',
      agent: 'Unassigned',
      time: 'Just now',
      locked: false
    }

    setTickets(prev => [newTicket, ...prev])
    setNewTitle('')
    setNewCustomer('')
    setShowNewTicket(false)
    setActiveTab('All Tickets')
  }

  return (
    <div className="app-container">

      {/* Sidebar */}

      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>

        <div className="brand">
          <div className="brand-icon">
            <Truck size={23} />
          </div>
          <div>
            <h2>Rapid<span>Dispatch</span></h2>
            <p>LIVE OPERATIONS</p>
          </div>
          <button className="close-menu" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <a className="nav-item active">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </a>

          <a className="nav-item">
            <Ticket size={19} />
            <span>All Tickets</span>
            <span className="nav-count">{tickets.length}</span>
          </a>

          <a className="nav-item">
            <Users size={19} />
            <span>My Team</span>
          </a>

          <a className="nav-item">
            <BarChart3 size={19} />
            <span>Analytics</span>
          </a>
        </nav>

        <div className="workspace-label">PREFERENCES</div>

        <nav className="sidebar-nav">
          <a className="nav-item">
            <Activity size={19} />
            <span>Live Activity</span>
          </a>

          <a className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </a>
        </nav>

        <div className="sidebar-bottom">

          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Zap size={19} />
            </div>
            <h4>Live Operations</h4>
            <p>Monitor every ticket in real time.</p>
            <span className="upgrade-status">
              <span className="online-dot"></span>
              System Operational
            </span>
          </div>

          <div className="profile">
            <div className="avatar">LN</div>
            <div className="profile-info">
              <h4>Laibah Naushin</h4>
              <p>Support Administrator</p>
            </div>
            <MoreHorizontal size={20} />
          </div>

        </div>
      </aside>

      {mobileMenu && (
        <div className="sidebar-overlay" onClick={() => setMobileMenu(false)} />
      )}

      {/* Main Content */}

      <main className="main-content">

        <header className="topbar">

          <div className="breadcrumb">
            <button className="menu-toggle" onClick={() => setMobileMenu(true)}>
              <Menu size={21} />
            </button>
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="topbar-right">

            <div className="system-status">
              <span className={`online-dot ${connected ? '' : 'offline-dot'}`}></span>
              {connected ? 'All Systems Operational' : 'Connection Lost'}
            </div>

            <button className="icon-button notification-btn">
              <Bell size={19} />
              <span className="notification-dot"></span>
            </button>

            <div className="top-avatar">LN</div>

          </div>
        </header>

        {!connected && (
          <div className="connection-banner">
            Connection Lost: Reconnecting...
          </div>
        )}

        <div className="dashboard-content">

          <div className="welcome-section">

            <div>
              <div className="eyebrow">
                <span className="eyebrow-line"></span>
                OPERATIONS OVERVIEW
              </div>

              <h1>Good morning, Laibah</h1>

              <p>
                Here's what's happening with your support operations today.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowNewTicket(true)}
            >
              <Plus size={19} />
              Create New Ticket
            </button>

          </div>

          {/* Statistics */}

          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Tickets</span>
                <div className="stat-icon blue">
                  <Ticket size={20} />
                </div>
              </div>
              <h2>{tickets.length}</h2>
              <div className="stat-footer">
                <span className="trend">
                  <ArrowUpRight size={15} /> Live
                </span>
                <span>All support tickets</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Open Tickets</span>
                <div className="stat-icon orange">
                  <AlertCircle size={20} />
                </div>
              </div>
              <h2>{openTickets}</h2>
              <div className="stat-footer">
                <span className="stat-neutral">Needs attention</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>In Progress</span>
                <div className="stat-icon purple">
                  <Clock size={20} />
                </div>
              </div>
              <h2>{progressTickets}</h2>
              <div className="stat-footer">
                <span className="stat-neutral">Currently being handled</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Resolved</span>
                <div className="stat-icon green">
                  <CheckCircle2 size={20} />
                </div>
              </div>
              <h2>{resolvedTickets}</h2>
              <div className="stat-footer">
                <span className="trend">
                  <CheckCircle2 size={14} /> Completed
                </span>
                <span>Successfully closed</span>
              </div>
            </div>

          </section>

          {/* Tickets Section */}

          <section className="tickets-section">

            <div className="section-heading">

              <div>
                <div className="heading-title">
                  <h2>Support Tickets</h2>
                  <span className="live-badge">
                    <span className="online-dot"></span>
                    LIVE
                  </span>
                </div>

                <p>Manage and monitor your active support requests.</p>
              </div>

              <button className="secondary-button">
                <BarChart3 size={17} />
                View Reports
              </button>

            </div>

            <div className="ticket-toolbar">

              <div className="filter-tabs">

                {['All Tickets', 'Open', 'In Progress', 'Resolved'].map(tab => (
                  <button
                    key={tab}
                    className={`filter-tab ${activeTab === tab ? 'selected' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                    {tab === 'All Tickets' && (
                      <span className="tab-count">{tickets.length}</span>
                    )}
                  </button>
                ))}

              </div>

              <div className="search-box">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

            </div>

            {/* Ticket Table */}

            <div className="table-wrapper">

              <table className="tickets-table">

                <thead>
                  <tr>
                    <th>TICKET DETAILS</th>
                    <th>PRIORITY</th>
                    <th>STATUS</th>
                    <th>ASSIGNED AGENT</th>
                    <th>LAST UPDATED</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredTickets.map(ticket => (

                    <tr
                      key={ticket.id}
                      className={ticket.locked ? 'locked-row' : ''}
                    >

                      <td>
                        <div className="ticket-details">
                          <span className="ticket-id">#{ticket.id}</span>
                          <strong>{ticket.title}</strong>
                          <small>{ticket.customer}</small>
                        </div>
                      </td>

                      <td>
                        <span className={`priority-badge ${ticket.priority.toLowerCase()}`}>
                          <span className="priority-dot"></span>
                          {ticket.priority}
                        </span>
                      </td>

                      <td>
                        <span className={`status-badge ${ticket.status.toLowerCase().replace(' ', '-')}`}>
                          {ticket.status}
                        </span>
                      </td>

                      <td>
                        <div className="agent-cell">
                          <div className="agent-avatar">
                            {ticket.agent === 'Unassigned'
                              ? '?'
                              : ticket.agent.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span>{ticket.agent}</span>
                        </div>

                        {ticket.locked && (
                          <div className="lock-label">
                            <Lock size={12} /> Locked by {ticket.lockedBy}
                          </div>
                        )}
                      </td>

                      <td className="time-cell">{ticket.time}</td>

                      <td>
                        <button
                          className={`action-button ${ticket.locked ? 'unlock-action' : ''}`}
                          onClick={() => {
                            if (ticket.locked) {
                              if (ticket.lockedBy === myAgent) {
                                handleUnlock(ticket.id)
                              }
                            } else {
                              handleLock(ticket.id)
                            }
                          }}
                          disabled={ticket.locked && ticket.lockedBy !== myAgent}
                        >
                          {ticket.locked && ticket.lockedBy !== myAgent ? (
                            <>
                              <Lock size={14} /> Locked
                            </>
                          ) : ticket.locked ? (
                            <>
                              <Unlock size={14} /> Unlock
                            </>
                          ) : (
                            <>
                              <Lock size={14} /> Edit
                            </>
                          )}
                        </button>
                      </td>

                    </tr>

                  ))}

                  {filteredTickets.length === 0 && (
                    <tr>
                      <td colSpan={6} className="empty-state">
                        No tickets found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            <div className="table-footer">
              <span>
                Showing <strong>{filteredTickets.length}</strong> of{' '}
                <strong>{tickets.length}</strong> tickets
              </span>
              <span>Updated just now</span>
            </div>

          </section>

          {/* Bottom Cards */}

          <section className="bottom-grid">

            <div className="bottom-card">

              <div className="bottom-card-heading">
                <div>
                  <h3>Team Availability</h3>
                  <p>Support agents currently online</p>
                </div>
                <Users size={21} />
              </div>

              <div className="team-info">
                <div className="team-avatars">
                  <span>JW</span>
                  <span>OS</span>
                  <span>WT</span>
                  <span>LN</span>
                </div>
                <strong>4 agents online</strong>
                <span className="online-dot"></span>
              </div>

            </div>

            <div className="bottom-card">

              <div className="bottom-card-heading">
                <div>
                  <h3>Live Operations</h3>
                  <p>Real-time system monitoring</p>
                </div>
                <Activity size={21} />
              </div>

              <div className="operation-info">
                <div>
                  <span className={`online-dot ${connected ? '' : 'offline-dot'}`}></span>
                  <strong>{connected ? 'System Operational' : 'Reconnecting...'}</strong>
                </div>
                <span className="operation-tag">
                  {connected ? 'CONNECTED' : 'DISCONNECTED'}
                </span>
              </div>

            </div>

          </section>

          <footer className="dashboard-footer">
            <span>© 2026 RapidDispatch Freight & Logistics</span>
            <span>Live Ops Helpdesk · Version 1.0.0</span>
          </footer>

        </div>

      </main>

      {/* New Ticket Modal */}

      {showNewTicket && (

        <div className="modal-overlay">

          <div className="ticket-modal">

            <div className="modal-header">
              <div>
                <h2>Create New Ticket</h2>
                <p>Add a new customer support request.</p>
              </div>

              <button
                className="icon-button"
                onClick={() => setShowNewTicket(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket}>

              <label>Issue Title</label>
              <input
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="Enter issue title"
                required
              />

              <label>Customer Name</label>
              <input
                value={newCustomer}
                onChange={e => setNewCustomer(e.target.value)}
                placeholder="Enter customer name"
                required
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowNewTicket(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  <Plus size={17} />
                  Create Ticket
                </button>
              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default App