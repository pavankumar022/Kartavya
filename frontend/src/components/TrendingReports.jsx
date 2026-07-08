import { useState, useEffect } from 'react'
import { Heart, MessageSquare, Share2, ThumbsUp, Trash2, Award, Brain } from 'lucide-react'
import ClickBubbleEffect from './ClickBubbleEffect'
import { getReports, upvoteReport } from '../utils/reports'
import { toggleLike, addComment, getReportSocialData } from '../utils/socialFeatures'
import { addNotification } from '../utils/notifications'

const TrendingReports = ({ filterCategory = '', filterStatus = '', filterSearch = '', sortBy = 'recent', showOnlyUser = false }) => {
  const [reports, setReports] = useState([])
  const [activeCommentBox, setActiveCommentBox] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    setCurrentUser(JSON.parse(localStorage.getItem('user') || 'null'))
    loadReports()

    // Listen to points/reports update custom events
    const handleUpdate = () => loadReports()
    window.addEventListener('notificationAdded', handleUpdate)
    return () => window.removeEventListener('notificationAdded', handleUpdate)
  }, [])

  const loadReports = () => {
    let list = getReports()

    // Seed mock reports if database is empty to make UI look beautiful and fully functional
    if (list.length === 0) {
      const mockReports = [
        {
          id: 101,
          title: 'Pothole on Main Link Road',
          description: 'A deep pothole in the center of the lane causing motor vehicles to swerve dangerously.',
          category: 'Potholes',
          location: 'Mumbai, Maharashtra',
          status: 'in-progress',
          priority: 'high',
          createdAt: new Date(Date.now() - 2 * 3600000 * 24).toISOString(),
          upvotes: 14,
          reporterName: 'Amit Sharma',
          image: null,
          socialMetrics: { likes: [], comments: [], shares: [] }
        },
        {
          id: 102,
          title: 'Broken Streetlight near Junction',
          description: 'The street light has been out for 3 weeks, creating a safety risk for evening commuters.',
          category: 'Streetlights',
          location: 'New Delhi, NCR',
          status: 'resolved',
          priority: 'medium',
          createdAt: new Date(Date.now() - 5 * 3600000 * 24).toISOString(),
          upvotes: 28,
          reporterName: 'Priya Verma',
          image: null,
          socialMetrics: { likes: [], comments: [], shares: [] }
        },
        {
          id: 103,
          title: 'Overflowing Municipal Garbage Bin',
          description: 'Trash collection has been missed for 5 days. Garbage is spilling onto the footpath.',
          category: 'Garbage',
          location: 'Bangalore, Karnataka',
          status: 'open',
          priority: 'critical',
          createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
          upvotes: 42,
          reporterName: 'Suresh Gowda',
          image: null,
          socialMetrics: { likes: [], comments: [], shares: [] }
        },
        {
          id: 104,
          title: 'Water Main Pipe Leaking',
          description: 'Substantial clean drinking water is leaking from the joint under the pavement.',
          category: 'Water Leaks',
          location: 'Chennai, Tamil Nadu',
          status: 'open',
          priority: 'medium',
          createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
          upvotes: 9,
          reporterName: 'Rohan Krishnan',
          image: null,
          socialMetrics: { likes: [], comments: [], shares: [] }
        }
      ]
      localStorage.setItem('reportedIssues', JSON.stringify(mockReports))
      list = mockReports
    }

    setReports(list)
  }

  // Handle support/upvote action
  const handleUpvote = (id) => {
    upvoteReport(id)
    loadReports()
    addNotification('Upvoted Issue', 'Your support has been registered!', 'success')
  }

  // Handle social like action
  const handleLike = (id) => {
    if (!currentUser) {
      alert('Please sign in to like this issue.')
      return
    }
    toggleLike(id, currentUser.id)
    loadReports()
  }

  // Handle comment submit
  const handleCommentSubmit = (id) => {
    if (!currentUser) {
      alert('Please sign in to comment.')
      return
    }
    if (!commentText.trim()) return

    addComment(id, currentUser.id, currentUser.name, commentText.trim())
    setCommentText('')
    setActiveCommentBox(null)
    loadReports()
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      const all = getReports()
      const updated = all.filter(r => r.id !== id)
      localStorage.setItem('reportedIssues', JSON.stringify(updated))
      loadReports()
      addNotification('Report Removed', 'Your issue report was deleted.', 'info')
    }
  }

  const getCategoryImage = (category) => {
    const cat = (category || '').toLowerCase()
    if (cat.includes('pothole') || cat.includes('road')) return '🛣️'
    if (cat.includes('streetlight') || cat.includes('electricity')) return '💡'
    if (cat.includes('garbage') || cat.includes('sanitation') || cat.includes('waste')) return '🗑️'
    if (cat.includes('water')) return '💧'
    if (cat.includes('park')) return '🌳'
    if (cat.includes('traffic')) return '🚦'
    if (cat.includes('safety') || cat.includes('police')) return '🛡️'
    return '📝'
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200'
    }
  }

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-700 border-red-200 font-bold'
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-200 font-semibold'
      case 'medium': return 'bg-amber-100 text-amber-600 border-amber-200 font-medium'
      default: return 'bg-green-50 text-green-600 border-green-200'
    }
  }

  // Filter and sort reports
  const filteredReports = reports.filter(r => {
    // 1. User guard
    if (showOnlyUser && currentUser && r.reportedBy !== currentUser.id) return false
    
    // 2. Category match
    if (filterCategory && filterCategory !== 'All Categories') {
      const cleanCat = r.category?.toLowerCase() || ''
      const cleanFilter = filterCategory.toLowerCase()
      if (!cleanCat.includes(cleanFilter.slice(0, 5))) return false
    }

    // 3. Status match
    if (filterStatus && filterStatus !== 'All Status') {
      const cleanStat = r.status?.toLowerCase() || ''
      const cleanFilter = filterStatus.toLowerCase().replace(' ', '-')
      if (cleanStat !== cleanFilter) return false
    }

    // 4. Search text match
    if (filterSearch) {
      const search = filterSearch.toLowerCase()
      const title = (r.title || '').toLowerCase()
      const desc = (r.description || '').toLowerCase()
      const loc = (r.location || '').toLowerCase()
      if (!title.includes(search) && !desc.includes(search) && !loc.includes(search)) return false
    }

    return true
  }).sort((a, b) => {
    if (sortBy === 'popular') {
      return (b.upvotes || 0) - (a.upvotes || 0)
    }
    // Default: recent
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return (
    <section className="py-2 animate-fade-in">
      {filteredReports.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <span className="text-5xl block mb-3">🔍</span>
          <h3 className="text-lg font-bold text-dark-gray mb-1">No Matching Reports</h3>
          <p className="text-gray-500 text-sm">Try modifying your filters or search terms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredReports.map((report) => {
            const social = getReportSocialData(report.id)
            const isUserReport = currentUser && report.reportedBy === currentUser.id
            const hasLiked = currentUser && social.likes.includes(currentUser.id)

            return (
              <div
                key={report.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-100 flex flex-col overflow-hidden"
              >
                {/* Image Banner */}
                <div className="h-40 bg-beige-light/40 relative flex items-center justify-center border-b border-gray-100">
                  {report.image ? (
                    <img src={report.image} alt={report.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-6xl select-none">{getCategoryImage(report.category)}</span>
                  )}

                  {/* Priority Tag */}
                  <span className={`absolute top-3 left-3 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border shadow-sm ${getPriorityBadgeClass(report.priority)}`}>
                    {report.priority || 'medium'}
                  </span>

                  {/* Delete button for user's own reports */}
                  {isUserReport && (
                    <button
                      onClick={() => handleDelete(report.id)}
                      className="absolute top-3 right-3 p-1.5 bg-white/90 hover:bg-red-50 text-gray-500 hover:text-dark-red rounded-lg transition-colors shadow-sm"
                      title="Delete Report"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Body info */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                        {report.category || 'General'}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(report.status)}`}>
                        {report.status?.replace('-', ' ')}
                      </span>
                    </div>

                    <h3 className="text-base md:text-lg font-bold text-dark-gray mb-1 leading-snug line-clamp-1">
                      {report.title}
                    </h3>
                    
                    <p className="text-gray-500 text-xs line-clamp-2 mb-3 leading-relaxed">
                      {report.description}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs text-gray-400 mb-3 flex items-center justify-between">
                      <span className="truncate max-w-[140px]">📍 {report.location}</span>
                      <span className="font-semibold text-orange-primary flex items-center gap-0.5">
                        <Award className="w-3.5 h-3.5" /> {report.reporterName || 'Citizen'}
                      </span>
                    </div>

                    {/* AI Tag indicator if present */}
                    {report.aiAnalysis && (
                      <div className="mb-3 bg-beige-light/30 border border-orange-primary/10 rounded-xl px-2.5 py-1.5 text-[10px] text-gray-600 flex items-center gap-1.5 font-medium">
                        <Brain className="w-3.5 h-3.5 text-dark-red" />
                        <span className="truncate">{report.aiAnalysis.analysis}</span>
                      </div>
                    )}

                    {/* Action Triggers */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs font-semibold text-gray-500">
                      <button
                        onClick={() => handleUpvote(report.id)}
                        className="flex items-center gap-1 hover:text-orange-primary transition-colors text-dark-red bg-dark-red/5 hover:bg-dark-red/10 px-2 py-1.5 rounded-lg border border-dark-red/15"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span>Upvote ({report.upvotes || 0})</span>
                      </button>

                      <button
                        onClick={() => handleLike(report.id)}
                        className={`flex items-center gap-1 transition-colors px-2 py-1.5 rounded-lg ${hasLiked ? 'text-orange-primary bg-orange-primary/5 border border-orange-primary/20' : 'hover:text-orange-primary hover:bg-gray-50'}`}
                      >
                        <Heart className="w-4 h-4 fill-current" />
                        <span>{social.likes.length || 0}</span>
                      </button>

                      <button
                        onClick={() => setActiveCommentBox(activeCommentBox === report.id ? null : report.id)}
                        className="flex items-center gap-1 hover:text-orange-primary hover:bg-gray-50 px-2 py-1.5 rounded-lg transition-colors"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>{social.comments.length || 0}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Inline Comment Drawer */}
                {activeCommentBox === report.id && (
                  <div className="bg-beige-light/40 border-t border-gray-100 p-3 space-y-3 animate-slide-up">
                    <div className="max-h-24 overflow-y-auto space-y-2">
                      {social.comments.map((c, idx) => (
                        <div key={idx} className="bg-white rounded-lg p-2 text-[10px] border border-gray-100 shadow-sm">
                          <span className="font-bold text-gray-700 block">{c.userName}</span>
                          <p className="text-gray-600 mt-0.5">{c.comment}</p>
                        </div>
                      ))}
                      {social.comments.length === 0 && (
                        <p className="text-[10px] text-gray-400 text-center py-2">No comments yet. Write one below!</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add a public comment..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-dark-red"
                      />
                      <button
                        onClick={() => handleCommentSubmit(report.id)}
                        className="px-3 py-1.5 bg-dark-red text-white text-xs font-bold rounded-lg hover:bg-dark-red-light transition-colors"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default TrendingReports
