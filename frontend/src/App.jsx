import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import Features from './components/Features'
import AuthoritiesHighlight from './components/AuthoritiesHighlight'
import TrendingReports from './components/TrendingReports'
import Footer from './components/Footer'
import DashboardSidebar from './components/DashboardSidebar'
import Profile from './components/Profile'
import ReportForm from './components/ReportForm'
import Leaderboard from './components/Leaderboard'
import Authorities from './components/Authorities'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [user, setUser] = useState(null)
  
  // Dashboard stats state
  const [dashStats, setDashStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0
  })

  // Feed search/filters state
  const [feedSearch, setFeedSearch] = useState('')
  const [feedCategory, setFeedCategory] = useState('All Categories')
  const [feedStatus, setFeedStatus] = useState('All Status')
  const [feedSort, setFeedSort] = useState('recent')

  // Define dashboard pages that should keep sidebar open
  const dashboardPages = ['dashboard', 'reports', 'profile', 'leaderboard', 'achievements', 'statistics', 'authorities', 'feed', 'report']

  // Auto-login/seed user on start and keep them logged in
  useEffect(() => {
    let storedUser = JSON.parse(localStorage.getItem('user') || 'null')
    if (!storedUser) {
      storedUser = {
        id: 999,
        name: 'Kartavya Citizen',
        email: 'citizen@kartavya.gov.in',
        phone: '+919876543210',
        state: 'Delhi',
        city: 'New Delhi',
        pincode: '110001',
        role: 'Citizen',
        points: 2450,
        joinDate: 'July 2026'
      }
      localStorage.setItem('user', JSON.stringify(storedUser))
      localStorage.setItem('token', 'token-999')
      
      const registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
      if (!registered.some(u => u.id === storedUser.id)) {
        registered.push(storedUser)
        localStorage.setItem('registeredUsers', JSON.stringify(registered))
      }
    }
    setUser(storedUser)
    refreshStats(storedUser.id)

    // Listener for real-time user points updates
    const handlePointsUpdate = (e) => {
      if (e.detail) {
        setUser(e.detail)
        refreshStats(e.detail.id)
      }
    }
    window.addEventListener('userPointsUpdated', handlePointsUpdate)
    window.addEventListener('notificationAdded', () => {
      const u = JSON.parse(localStorage.getItem('user') || 'null')
      if (u) refreshStats(u.id)
    })
    return () => {
      window.removeEventListener('userPointsUpdated', handlePointsUpdate)
    }
  }, [])

  const refreshStats = (userId) => {
    const all = JSON.parse(localStorage.getItem('reportedIssues') || '[]')
    const userReports = all.filter(r => r.reportedBy === userId)
    
    setDashStats({
      total: userReports.length,
      pending: userReports.filter(r => r.status === 'open' || r.status === 'pending').length,
      inProgress: userReports.filter(r => r.status === 'in-progress').length,
      resolved: userReports.filter(r => r.status === 'resolved').length
    })
  }

  const handleNavigate = (page) => {
    setCurrentPage(page)
    if (page === 'home') {
      setSidebarOpen(false)
    } else if (dashboardPages.includes(page)) {
      const isMobile = window.innerWidth < 768
      if (!isMobile) {
        setSidebarOpen(true)
      }
    }
  }

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape' && currentPage !== 'home') {
        setCurrentPage('home')
        setSidebarOpen(false)
      }
    }

    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [currentPage])

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
      case 'reports':
        return (
          <div className="min-h-screen bg-beige-light py-4 px-3 md:py-6 md:px-4 animate-fade-in">
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-dark-gray mb-4 md:mb-6">My Reports Panel</h1>

              {/* Stats Counters */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-4 md:mb-6">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                  <div className="text-2xl md:text-3xl font-bold text-dark-gray">{dashStats.total}</div>
                  <div className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Total Reports</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                  <div className="text-2xl md:text-3xl font-bold text-red-600">{dashStats.pending}</div>
                  <div className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Pending Action</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                  <div className="text-2xl md:text-3xl font-bold text-blue-600">{dashStats.inProgress}</div>
                  <div className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">In Progress</div>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                  <div className="text-2xl md:text-3xl font-bold text-green-600">{dashStats.resolved}</div>
                  <div className="text-xs md:text-sm text-gray-500 font-semibold mt-0.5">Resolved</div>
                </div>
              </div>

              {/* Reports List */}
              <div className="bg-white rounded-2xl shadow-sm p-4 md:p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
                  <h2 className="text-lg md:text-xl font-bold text-dark-gray">Your Action Logs</h2>
                  <button 
                    onClick={() => handleNavigate('report')}
                    className="px-4 py-2 bg-dark-red text-white text-xs md:text-sm font-semibold rounded-lg hover:bg-dark-red-light transition-all"
                  >
                    + Submit New Report
                  </button>
                </div>
                
                {dashStats.total === 0 ? (
                  <div className="text-center py-8 md:py-12">
                    <div className="text-4xl md:text-5xl mb-2 md:mb-3">📋</div>
                    <h3 className="text-base md:text-lg font-semibold text-dark-gray mb-2">No Reports Registered</h3>
                    <p className="text-sm md:text-base text-gray-500 mb-4">Start reporting civic issues in your local community.</p>
                  </div>
                ) : (
                  <TrendingReports showOnlyUser={true} />
                )}
              </div>
            </div>
          </div>
        )
      case 'profile':
        return (
          <div className="min-h-screen bg-beige-light py-8">
            <Profile />
          </div>
        )
      case 'report':
        return (
          <div className="min-h-screen bg-beige-light py-8">
            <ReportForm onNavigate={handleNavigate} />
          </div>
        )
      case 'leaderboard':
        return (
          <div className="min-h-screen bg-beige-light py-8">
            <Leaderboard />
          </div>
        )
      case 'authorities':
        return (
          <div className="min-h-screen bg-beige-light py-8">
            <Authorities />
          </div>
        )
      case 'feed':
        return (
          <div className="min-h-screen bg-beige-light py-4 px-3 md:py-6 md:px-4 animate-fade-in">
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <h1 className="text-2xl md:text-3xl font-bold text-dark-gray mb-4 md:mb-6">Global Search Feed</h1>

              {/* Advanced Search HUD */}
              <div className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100 mb-6 space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    value={feedSearch}
                    onChange={(e) => setFeedSearch(e.target.value)}
                    placeholder="Search issues by name, description or locality..."
                    className="w-full pl-4 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:border-dark-red focus:outline-none text-sm md:text-base text-dark-gray"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">🔍</div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select 
                    value={feedCategory}
                    onChange={(e) => setFeedCategory(e.target.value)}
                    className="px-3 py-2.5 border border-gray-200 rounded-xl focus:border-dark-red focus:outline-none bg-white text-xs md:text-sm text-gray-600"
                  >
                    <option>All Categories</option>
                    <option>Potholes</option>
                    <option>Garbage</option>
                    <option>Streetlights</option>
                    <option>Water Leaks</option>
                    <option>Traffic Issues</option>
                    <option>Public Safety</option>
                    <option>Other</option>
                  </select>
                  
                  <select 
                    value={feedStatus}
                    onChange={(e) => setFeedStatus(e.target.value)}
                    className="px-3 py-2.5 border border-gray-200 rounded-xl focus:border-dark-red focus:outline-none bg-white text-xs md:text-sm text-gray-600"
                  >
                    <option>All Status</option>
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                  </select>

                  <select 
                    value={feedSort}
                    onChange={(e) => setFeedSort(e.target.value)}
                    className="px-3 py-2.5 border border-gray-200 rounded-xl focus:border-dark-red focus:outline-none bg-white text-xs md:text-sm text-gray-600"
                  >
                    <option value="recent">Sort by: Recent</option>
                    <option value="popular">Sort by: Popular Upvotes</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Filtered Reports list */}
              <TrendingReports 
                filterSearch={feedSearch}
                filterCategory={feedCategory}
                filterStatus={feedStatus}
                sortBy={feedSort}
              />
            </div>
          </div>
        )
      case 'achievements':
        return (
          <div className="min-h-screen bg-beige-light py-8">
            <Profile />
          </div>
        )
      case 'statistics':
        return (
          <div className="min-h-screen bg-beige-light py-8 animate-fade-in">
            <div className="max-w-6xl mx-auto px-4">
              <h1 className="text-3xl md:text-4xl font-bold text-dark-gray mb-6">Local Civic Analytics</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <h2 className="text-lg font-bold text-dark-gray mb-4 border-b border-gray-100 pb-2">Category Spread</h2>
                  <div className="space-y-3 text-xs md:text-sm">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Potholes & Roads</span>
                        <span className="font-bold">42%</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-dark-red h-full rounded-full" style={{ width: '42%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Garbage & Waste</span>
                        <span className="font-bold">28%</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-orange-primary h-full rounded-full" style={{ width: '28%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Streetlights & Safety</span>
                        <span className="font-bold">18%</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-yellow-500 h-full rounded-full" style={{ width: '18%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Water Spillage & Infrastructure</span>
                        <span className="font-bold">12%</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full rounded-full" style={{ width: '12%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                  <h2 className="text-lg font-bold text-dark-gray mb-4 border-b border-gray-100 pb-2">Authority Resolution Performance</h2>
                  <div className="grid grid-cols-2 gap-4 py-2">
                    <div className="bg-beige-light/50 border border-orange-primary/10 rounded-xl p-4 text-center">
                      <div className="text-3xl font-bold text-dark-red">84.2%</div>
                      <div className="text-xs text-gray-500 mt-1 font-semibold">Average Department Resolution SLA</div>
                    </div>
                    <div className="bg-beige-light/50 border border-orange-primary/10 rounded-xl p-4 text-center">
                      <div className="text-3xl font-bold text-green-600">3.2 days</div>
                      <div className="text-xs text-gray-500 mt-1 font-semibold">Average Resolution Time</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      default:
        return (
          <>
            <Hero onNavigate={handleNavigate} />
            <HowItWorks />
            <Features />
            <AuthoritiesHighlight onNavigate={handleNavigate} />
            <Footer />
          </>
        )
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        user={user}
      />
      
      {/* Sidebar - Hidden on mobile by default */}
      {sidebarOpen && dashboardPages.includes(currentPage) && (
        <>
          {/* Mobile Overlay */}
          <div 
            className="fixed inset-0 bg-black/50 z-30 md:hidden animate-fade-in" 
            onClick={() => setSidebarOpen(false)}
          />
          <DashboardSidebar
            currentPage={currentPage}
            onNavigate={handleNavigate}
            onClose={() => setSidebarOpen(false)}
          />
        </>
      )}

      {/* Main Content - No margin on mobile */}
      <div className={sidebarOpen && dashboardPages.includes(currentPage) ? 'md:ml-64' : ''}>
        {renderPage()}
      </div>
    </div>
  )
}

export default App
