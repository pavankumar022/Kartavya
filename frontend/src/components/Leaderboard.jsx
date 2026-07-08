import { useState, useEffect } from 'react'
import { getLeaderboardData } from '../utils/achievements'

const Leaderboard = () => {
  const [users, setUsers] = useState([])

  useEffect(() => {
    const data = getLeaderboardData()
    
    // Seed default mock leaderboard users if registeredUsers is empty/small
    if (data.length <= 1) {
      const mockUsers = [
        { rank: 1, name: 'Rajesh Kumar', points: 5420, tier: { name: 'Gold', icon: '👑' }, reportCount: 45, resolvedCount: 38, leaderboardTier: { icon: '👑' } },
        { rank: 2, name: 'Priya Sharma', points: 4890, tier: { name: 'Gold', icon: '🥇' }, reportCount: 42, resolvedCount: 35, leaderboardTier: { icon: '🥇' } },
        { rank: 3, name: 'Amit Patel', points: 4650, tier: { name: 'Gold', icon: '🥈' }, reportCount: 40, resolvedCount: 33, leaderboardTier: { icon: '🥈' } },
        { rank: 4, name: 'Sneha Reddy', points: 4320, tier: { name: 'Silver', icon: '🥉' }, reportCount: 38, resolvedCount: 30, leaderboardTier: { icon: '🥉' } },
        { rank: 5, name: 'Vikram Singh', points: 4100, tier: { name: 'Silver', icon: '⭐' }, reportCount: 36, resolvedCount: 28, leaderboardTier: { icon: '⭐' } },
      ]
      
      // If we have a logged in user, merge them into the leaderboard
      if (data.length === 1) {
        const currentUser = data[0]
        const merged = [...mockUsers]
        
        // Find insert spot
        let inserted = false
        for (let i = 0; i < merged.length; i++) {
          if (currentUser.points > merged[i].points) {
            merged.splice(i, 0, currentUser)
            inserted = true
            break
          }
        }
        if (!inserted) {
          merged.push(currentUser)
        }
        
        // Recalculate rank and badges
        const formatted = merged.map((u, idx) => {
          const rank = idx + 1
          let icon = '⭐'
          if (rank === 1) icon = '👑'
          else if (rank === 2) icon = '🥇'
          else if (rank === 3) icon = '🥈'
          else if (rank === 4) icon = '🥉'
          
          return {
            ...u,
            rank,
            leaderboardTier: { icon }
          }
        })
        setUsers(formatted)
      } else {
        setUsers(mockUsers)
      }
    } else {
      setUsers(data)
    }
  }, [])

  const getTierColor = (tierName) => {
    switch (tierName) {
      case 'Legendary':
      case 'Gold':
        return 'bg-yellow-400 text-gray-900 font-bold'
      case 'Master':
      case 'Silver':
        return 'bg-purple-100 text-purple-800 border border-purple-200'
      case 'Expert':
        return 'bg-blue-100 text-blue-800 border border-blue-200'
      case 'Advanced':
        return 'bg-green-100 text-green-800 border border-green-200'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getRankColor = (rank) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-50 to-amber-100/50'
    if (rank === 2) return 'bg-gradient-to-r from-gray-50 to-slate-100/50'
    if (rank === 3) return 'bg-gradient-to-r from-orange-50 to-orange-100/50'
    return 'bg-white'
  }

  return (
    <div className="max-w-6xl mx-auto px-3 md:px-4 py-4 md:py-8 animate-fade-in">
      <div className="text-center mb-6 md:mb-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-dark-gray mb-2 md:mb-3 flex items-center justify-center gap-2">
          🏆 National Leaderboard
        </h1>
        <p className="text-sm sm:text-base md:text-lg text-gray-500 font-semibold px-4">
          Celebrating citizens taking ownership of public utility and community standards
        </p>
      </div>

      <div className="bg-white rounded-2xl md:rounded-3xl shadow-lg overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-gray text-white text-xs md:text-sm font-semibold">
              <tr>
                <th className="px-4 py-4 text-left">Rank</th>
                <th className="px-4 py-4 text-left">Citizen</th>
                <th className="px-4 py-4 text-left">Points</th>
                <th className="px-4 py-4 text-left hidden sm:table-cell">Tier</th>
                <th className="px-4 py-4 text-left hidden md:table-cell">Reports</th>
                <th className="px-4 py-4 text-left hidden md:table-cell">City / State</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.rank}
                  className={`border-b border-gray-100 hover:bg-beige-light/50 transition-colors ${getRankColor(user.rank)}`}
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-xl">{user.leaderboardTier?.icon || '👤'}</span>
                      <span className="font-bold text-sm md:text-base text-dark-gray">#{user.rank}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      {user.profilePhoto ? (
                        <img src={user.profilePhoto} alt="" className="w-8 h-8 rounded-full object-cover border border-orange-primary/20" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-dark-red text-white flex items-center justify-center font-bold text-xs">
                          {user.name?.charAt(0) || 'C'}
                        </div>
                      )}
                      <div className="font-semibold text-gray-800 text-xs md:text-sm">{user.name}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="font-bold text-dark-red text-sm md:text-base">{user.points.toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-4 hidden sm:table-cell">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTierColor(user.tier?.name || 'Beginner')}`}>
                      {user.tier?.name || 'Beginner'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-gray-700 text-xs md:text-sm hidden md:table-cell font-medium">{user.reportCount || user.reports || 0}</td>
                  <td className="px-4 py-4 text-gray-500 text-xs hidden md:table-cell">
                    {user.city ? `${user.city}, ${user.state || ''}` : 'Active Contributor'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Leaderboard

