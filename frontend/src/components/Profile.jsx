import { useState, useEffect } from 'react'
import { calculateUserPoints, getUserAchievements, getNextAchievement, getTierByReports } from '../utils/achievements'

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [user, setUser] = useState(null)
  
  const [stats, setStats] = useState({
    points: 0,
    reportsSubmitted: 0,
    issuesResolved: 0
  })

  const [achievements, setAchievements] = useState([])
  const [nextAchievement, setNextAchievement] = useState(null)
  const [userTier, setUserTier] = useState(null)

  const [editedData, setEditedData] = useState({
    name: '',
    email: '',
    phone: '',
    state: '',
    city: '',
    pincode: ''
  })

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'))
    if (storedUser) {
      setUser(storedUser)
      setEditedData({
        name: storedUser.name || '',
        email: storedUser.email || '',
        phone: storedUser.phone || '',
        state: storedUser.state || '',
        city: storedUser.city || '',
        pincode: storedUser.pincode || ''
      })
      loadStats(storedUser.id)
    }
  }, [])

  const loadStats = (userId) => {
    const allIssues = JSON.parse(localStorage.getItem('reportedIssues') || '[]')
    const userReports = allIssues.filter(issue => issue.reportedBy === userId)
    const resolvedReports = userReports.filter(issue => issue.status === 'resolved')

    const points = calculateUserPoints(userId)
    const userAchievements = getUserAchievements(userId)
    const next = getNextAchievement(userId)
    const tier = getTierByReports(userReports.length)

    setStats({
      points,
      reportsSubmitted: userReports.length,
      issuesResolved: resolvedReports.length
    })

    setAchievements(userAchievements)
    setNextAchievement(next)
    setUserTier(tier)
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const updated = { ...user, profilePhoto: reader.result }
        setUser(updated)
        localStorage.setItem('user', JSON.stringify(updated))
        
        // Sync registeredUsers
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
        const index = registeredUsers.findIndex(u => u.id === user.id)
        if (index !== -1) {
          registeredUsers[index].profilePhoto = reader.result
          localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers))
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleEditToggle = () => {
    if (isEditing) {
      // Save changes
      const updatedUser = { 
        ...user, 
        name: editedData.name, 
        email: editedData.email,
        phone: editedData.phone,
        state: editedData.state,
        city: editedData.city,
        pincode: editedData.pincode
      }
      setUser(updatedUser)
      localStorage.setItem('user', JSON.stringify(updatedUser))

      // Sync registeredUsers array
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
      const index = registeredUsers.findIndex(u => u.id === user.id)
      if (index !== -1) {
        registeredUsers[index] = { ...registeredUsers[index], ...updatedUser }
        localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers))
      }
    }
    setIsEditing(!isEditing)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setEditedData({ ...editedData, [name]: value })
  }

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center text-gray-500 font-semibold">
        Please log in to view your profile.
      </div>
    )
  }

  const activeTier = userTier || { name: 'Beginner', color: 'from-gray-500 to-gray-600', icon: '🎯' }

  return (
    <div className="max-w-6xl mx-auto px-3 md:px-4 py-4 md:py-8">
      <div className="bg-white rounded-2xl md:rounded-3xl shadow-lg p-4 md:p-6 lg:p-8 mb-4 md:mb-6 border border-gray-100 animate-fade-in">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6">
          {/* Profile Photo with Edit */}
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 bg-gradient-to-br from-dark-red to-orange-primary rounded-full flex items-center justify-center text-4xl md:text-5xl lg:text-6xl text-white font-bold overflow-hidden shadow-inner">
              {user.profilePhoto ? (
                <img src={user.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                user.name?.charAt(0) || 'U'
              )}
            </div>
            {/* Camera Icon for Photo Upload */}
            <label 
              htmlFor="profile-photo-upload" 
              className="absolute bottom-0 right-0 w-8 h-8 md:w-10 md:h-10 bg-orange-primary hover:bg-orange-primary/90 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-all"
            >
              <svg className="w-4 h-4 md:w-5 md:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </label>
            <input
              type="file"
              id="profile-photo-upload"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>

          {/* Profile Info */}
          <div className="flex-1 text-center md:text-left w-full">
            {isEditing ? (
              <div className="space-y-3 max-w-md mx-auto md:mx-0">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-0.5">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={editedData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-base font-bold text-dark-gray border-2 border-gray-200 rounded-lg focus:border-dark-red focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-0.5">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={editedData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm text-dark-gray border-2 border-gray-200 rounded-lg focus:border-dark-red focus:outline-none text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-0.5">Phone</label>
                    <input
                      type="text"
                      name="phone"
                      value={editedData.phone}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm text-dark-gray border-2 border-gray-200 rounded-lg focus:border-dark-red focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-0.5">City</label>
                    <input
                      type="text"
                      name="city"
                      value={editedData.city}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm text-dark-gray border-2 border-gray-200 rounded-lg focus:border-dark-red focus:outline-none text-sm"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-dark-gray mb-1">{user.name}</h1>
                <p className="text-gray-500 mb-2 text-sm md:text-base">{user.email}</p>
                <div className="text-xs text-gray-400 mb-4">Joined {user.joinDate || 'recently'}</div>
              </>
            )}
            <div className="flex flex-wrap gap-2 justify-center md:justify-start mt-3">
              <span className={`px-4 py-1.5 rounded-full font-semibold text-sm bg-gradient-to-r ${activeTier.color} text-white shadow-sm flex items-center gap-1.5`}>
                <span>{activeTier.icon}</span>
                <span>{activeTier.name} Tier</span>
              </span>
              <span className="px-4 py-1.5 rounded-full bg-green-600 text-white font-semibold text-sm shadow-sm">
                Role: {user.role || 'Citizen'}
              </span>
            </div>
          </div>

          {/* Edit Button */}
          <button
            onClick={handleEditToggle}
            className="px-4 md:px-5 py-2 bg-dark-red hover:bg-dark-red-light text-white rounded-xl font-semibold text-sm transition-all shadow-md flex items-center gap-1.5"
          >
            {isEditing ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save Profile
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Edit Profile
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-4 md:mb-6">
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-md p-4 md:p-6 text-center border border-gray-100 hover:shadow-lg transition-all">
          <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-dark-red mb-1">{stats.points}</div>
          <div className="text-gray-500 font-semibold text-sm md:text-base">Community Points</div>
        </div>
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-md p-4 md:p-6 text-center border border-gray-100 hover:shadow-lg transition-all">
          <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-orange-primary mb-1">{stats.reportsSubmitted}</div>
          <div className="text-gray-500 font-semibold text-sm md:text-base">Issues Reported</div>
        </div>
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-md p-4 md:p-6 text-center border border-gray-100 hover:shadow-lg transition-all">
          <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-green-600 mb-1">{stats.issuesResolved}</div>
          <div className="text-gray-500 font-semibold text-sm md:text-base">Issues Resolved</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-md p-4 md:p-6 border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
            <h2 className="text-xl md:text-2xl font-bold text-dark-gray">Badges Unlocked ({achievements.length})</h2>
            {nextAchievement && (
              <span className="text-xs text-orange-primary bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100 font-semibold">
                Next: {nextAchievement.name} ({stats.reportsSubmitted}/{nextAchievement.requirement})
              </span>
            )}
          </div>
          {achievements.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-gray-400">
              <span className="text-4xl mb-2">🎯</span>
              <p className="text-sm">Submit your first report to earn a badge!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {achievements.map((badge, index) => (
                <div
                  key={index}
                  className="bg-beige-light border border-orange-primary/10 rounded-2xl p-4 text-center hover:shadow-sm transition-all"
                >
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <div className="text-sm font-bold text-dark-gray mb-0.5">{badge.name}</div>
                  <div className="text-xs text-gray-500 leading-tight">{badge.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl md:rounded-3xl shadow-md p-4 md:p-6 border border-gray-100">
          <h2 className="text-xl md:text-2xl font-bold text-dark-gray mb-4 border-b border-gray-100 pb-3">Recent Achievements</h2>
          <div className="space-y-4">
            {achievements.slice(0, 3).map((badge, index) => (
              <div
                key={index}
                className="border-l-4 border-dark-red pl-4 py-1"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-dark-gray text-sm md:text-base">{badge.name}</span>
                  <span className="text-2xl">{badge.icon}</span>
                </div>
                <p className="text-xs md:text-sm text-gray-500">{badge.description}</p>
              </div>
            ))}
            {achievements.length === 0 && (
              <div className="py-10 text-center text-gray-400 text-sm">
                No recent activity records.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile

