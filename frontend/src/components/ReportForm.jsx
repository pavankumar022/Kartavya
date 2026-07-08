import { useState } from 'react'
import { Brain, Sparkles, CheckCircle, Shield, AlertTriangle, AlertCircle, Clock } from 'lucide-react'
import ClickBubbleEffect from './ClickBubbleEffect'
import LocationPicker from './LocationPicker'
import { addNotification } from '../utils/notifications'
import { analyzeImageForPriority } from '../utils/aiAnalysis'
import { calculateComprehensivePriority } from '../utils/comprehensivePriority'
import { POINTS, getUserAchievements } from '../utils/achievements'

const ReportForm = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
  })
  
  const [image, setImage] = useState(null)
  const [locationData, setLocationData] = useState(null)
  const [loading, setLoading] = useState(false)
  
  // AI analysis state
  const [analyzingImage, setAnalyzingImage] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState(null)
  const [comprehensiveAnalysis, setComprehensiveAnalysis] = useState(null)

  const categories = [
    'Potholes',
    'Garbage',
    'Streetlights',
    'Water Leaks',
    'Traffic Issues',
    'Public Safety',
    'Other'
  ]

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      const dataUrl = event.target.result
      setImage(dataUrl)
      
      // Auto analyze image
      setAnalyzingImage(true)
      setAiAnalysis(null)
      setComprehensiveAnalysis(null)
      
      addNotification(
        'Image Uploaded',
        'AI is starting analysis of the uploaded issue image...',
        'info'
      )

      try {
        // Run simulated client-side AI analysis
        const analysis = await analyzeImageForPriority(dataUrl, formData.category || 'Other')
        setAiAnalysis(analysis)
        
        // Also run location/integrated priority if coordinates are already set
        if (locationData?.coordinates) {
          const integrated = await calculateComprehensivePriority({
            category: formData.category,
            image: dataUrl,
            coordinates: locationData.coordinates,
            socialMetrics: { likes: 0, comments: 0, shares: 0 }
          })
          setComprehensiveAnalysis(integrated)
        }

        addNotification(
          'AI Analysis Complete',
          `Base priority determined as: ${analysis.priority.toUpperCase()}`,
          'success'
        )
      } catch (err) {
        console.error('AI Image analysis error:', err)
      } finally {
        setAnalyzingImage(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleLocationSelect = async (locData) => {
    setLocationData(locData)
    setFormData(prev => ({
      ...prev,
      location: locData.address?.formatted || locData.address || ''
    }))

    // Re-run comprehensive analysis since location coordinates updated
    if (image) {
      setAnalyzingImage(true)
      try {
        const integrated = await calculateComprehensivePriority({
          category: formData.category,
          image,
          coordinates: locData.coordinates,
          socialMetrics: { likes: 0, comments: 0, shares: 0 }
        })
        setComprehensiveAnalysis(integrated)
      } catch (err) {
        console.error('Integrated analysis error:', err)
      } finally {
        setAnalyzingImage(false)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    if (!user) {
      addNotification('Auth Required', 'Please log in to submit a civic report.', 'warning')
      alert('Please log in first to submit a report.')
      return
    }

    setLoading(true)

    try {
      // Simulate submission network delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      const allIssues = JSON.parse(localStorage.getItem('reportedIssues') || '[]')
      
      const newReport = {
        id: Date.now(),
        title: formData.title,
        description: formData.description,
        category: formData.category,
        location: formData.location,
        coordinates: locationData?.coordinates || null,
        image: image,
        status: 'open',
        reportedBy: user.id,
        reporterName: user.name,
        reporterEmail: user.email,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        upvotes: 0,
        socialMetrics: {
          likes: [],
          dislikes: [],
          comments: [],
          shares: [],
          reposts: []
        },
        aiAnalysis: aiAnalysis,
        comprehensiveAnalysis: comprehensiveAnalysis,
        priority: comprehensiveAnalysis?.finalPriority || aiAnalysis?.priority || 'medium'
      }

      // Add to beginning of local array
      allIssues.unshift(newReport)
      localStorage.setItem('reportedIssues', JSON.stringify(allIssues))

      // Track Achievements
      const prevAchievements = getUserAchievements(user.id)
      
      // Update user points in localStorage
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
      const userIdx = registeredUsers.findIndex(u => u.id === user.id)
      if (userIdx !== -1) {
        const newPoints = (registeredUsers[userIdx].points || 0) + POINTS.REPORT_SUBMITTED
        registeredUsers[userIdx].points = newPoints
        localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers))
        
        user.points = newPoints
        localStorage.setItem('user', JSON.stringify(user))
        window.dispatchEvent(new CustomEvent('userPointsUpdated', { detail: user }))
      }

      // Check if new achievements are unlocked
      const newAchievements = getUserAchievements(user.id)
      const newlyUnlocked = newAchievements.filter(
        newAch => !prevAchievements.some(prevAch => prevAch.id === newAch.id)
      )

      addNotification(
        'Civic Report Registered!',
        `Submitted successfully! +${POINTS.REPORT_SUBMITTED} points awarded.`,
        'success'
      )

      newlyUnlocked.forEach(ach => {
        addNotification(
          `🎉 Achievement Unlocked!`,
          `${ach.icon} ${ach.name}: ${ach.description}`,
          'success'
        )
      })

      // Go back to reports list
      onNavigate('dashboard')

    } catch (err) {
      console.error('Report submission failed:', err)
      addNotification('Submission Failed', 'Something went wrong. Please check your data.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'medium': return 'bg-amber-100 text-amber-800 border-amber-200'
      default: return 'bg-green-100 text-green-800 border-green-200'
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-3 md:px-4 py-4 md:py-8">
      <div className="bg-white rounded-2xl md:rounded-3xl shadow-lg p-4 md:p-6 lg:p-8 border border-gray-100 animate-fade-in">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-dark-gray mb-1">Report a Community Issue</h1>
        <p className="text-gray-500 text-sm md:text-base mb-6 md:mb-8">Your inputs help government bodies fast-track civic action.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Issue Title */}
          <div>
            <label className="block text-sm md:text-base font-bold text-dark-gray mb-2">
              Issue Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="e.g., Overflowing sewage or large pothole"
              className="w-full px-3 md:px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-dark-red focus:outline-none transition-all text-sm md:text-base"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm md:text-base font-bold text-dark-gray mb-2">
              Detailed Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Provide context e.g. how long it has been present, size, danger to pedestrians..."
              className="w-full px-3 md:px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-dark-red focus:outline-none transition-all resize-none text-sm md:text-base"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm md:text-base font-bold text-dark-gray mb-2">
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full px-3 md:px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-dark-red focus:outline-none transition-all bg-white text-sm md:text-base"
            >
              <option value="">Select a Category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Location Picker Component */}
          <div>
            <label className="block text-sm md:text-base font-bold text-dark-gray mb-2">
              Issue Location *
            </label>
            <LocationPicker onLocationSelect={handleLocationSelect} />
          </div>

          {/* Image Upload with Live AI Analysis HUD */}
          <div>
            <label className="block text-sm md:text-base font-bold text-dark-gray mb-2">
              Attach Proof Image (Triggers Auto AI Assessment)
            </label>
            <div className="border-2 border-dashed border-orange-primary/20 rounded-2xl p-4 md:p-6 text-center hover:border-dark-red transition-all bg-beige-light/35">
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer flex flex-col items-center justify-center py-2"
              >
                <div className="text-4xl mb-2">📸</div>
                <div className="text-dark-gray font-semibold mb-1 text-sm">
                  {image ? 'Replace Uploaded Image' : 'Select or Capture Photo'}
                </div>
                <div className="text-xs text-gray-500">Supports PNG, JPG up to 10MB</div>
              </label>
            </div>
          </div>

          {/* AI Analysis HUD overlay */}
          {image && (
            <div className="border-2 border-orange-primary/10 bg-gradient-to-br from-beige-light/30 to-white rounded-2xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 border-b border-orange-primary/10 pb-3">
                <div className="w-8 h-8 bg-dark-red rounded-lg flex items-center justify-center text-white">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-dark-gray text-sm md:text-base flex items-center gap-1.5">
                    Kartavya AI Impact Copilot
                    <Sparkles className="w-4 h-4 text-orange-primary animate-pulse" />
                  </h3>
                  <p className="text-gray-500 text-[10px] md:text-xs">Edge computer-vision diagnostic dashboard</p>
                </div>
              </div>

              {analyzingImage ? (
                <div className="py-8 flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 border-4 border-dark-red border-t-transparent rounded-full animate-spin"></div>
                  <div className="text-xs text-dark-gray font-semibold animate-pulse">Running semantic edge scan...</div>
                </div>
              ) : (
                <div className="space-y-4">
                  {aiAnalysis && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Photo preview with mock box */}
                      <div className="relative rounded-xl overflow-hidden bg-black max-h-48 border border-gray-200 flex items-center justify-center">
                        <img src={image} alt="Civic Proof" className="w-full h-full object-contain opacity-90" />
                        
                        {/* Render bounding boxes */}
                        {aiAnalysis.detectedObjects?.map((obj, i) => (
                          <div 
                            key={i} 
                            className="absolute border-2 border-orange-primary bg-orange-primary/10 text-white text-[8px] font-bold px-1 py-0.5 rounded"
                            style={{
                              left: `${obj.bbox[0]}%`,
                              top: `${obj.bbox[1]}%`,
                              width: `${obj.bbox[2]}%`,
                              height: `${obj.bbox[3]}%`
                            }}
                          >
                            {obj.class} ({Math.round(obj.score * 100)}%)
                          </div>
                        ))}
                      </div>

                      {/* AI diagnostics */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getPriorityStyle(comprehensiveAnalysis?.finalPriority || aiAnalysis.priority)}`}>
                            Priority: {(comprehensiveAnalysis?.finalPriority || aiAnalysis.priority).toUpperCase()}
                          </span>
                          <span className="text-xs font-semibold bg-gray-100 border border-gray-200 text-gray-700 px-2.5 py-1 rounded-full">
                            Confidence: {Math.round(aiAnalysis.confidence * 100)}%
                          </span>
                        </div>

                        <p className="text-xs md:text-sm text-gray-700 leading-relaxed font-medium">
                          {aiAnalysis.analysis}
                        </p>

                        {/* Technical properties */}
                        {aiAnalysis.advancedMetrics?.measurements && (
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 text-[10px] md:text-xs">
                            {Object.entries(aiAnalysis.advancedMetrics.measurements).map(([key, val]) => (
                              <div key={key} className="bg-beige-light/50 px-2.5 py-1.5 rounded-lg border border-orange-primary/5">
                                <span className="text-gray-400 block capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                                <span className="font-bold text-dark-gray">{String(val)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Comprehensive analysis - Routing & Recommendations */}
                  {comprehensiveAnalysis && (
                    <div className="bg-orange-primary/5 border border-orange-primary/10 rounded-xl p-3.5 space-y-2">
                      <h4 className="text-xs font-bold text-orange-primary flex items-center gap-1">
                        <Shield className="w-3.5 h-3.5" /> Department Routing Diagnosis
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-400">Primary Authority:</span>
                          <p className="font-bold text-dark-gray">{comprehensiveAnalysis.governmentRouting?.primary}</p>
                        </div>
                        <div>
                          <span className="text-gray-400">Integrated Score multiplier:</span>
                          <p className="font-bold text-dark-gray">
                            {comprehensiveAnalysis.locationAnalysis?.score ? `${comprehensiveAnalysis.locationAnalysis.score.toFixed(2)}x (Location Factor)` : '1.00x'}
                          </p>
                        </div>
                      </div>
                      
                      {comprehensiveAnalysis.recommendations?.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-orange-primary/10 space-y-1">
                          {comprehensiveAnalysis.recommendations.map((rec, i) => (
                            <p key={i} className="text-[10px] md:text-xs text-gray-600 flex items-center gap-1 font-medium">
                              • {rec}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Form Actions */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-3 border-2 border-gray-200 text-dark-gray hover:bg-gray-100 font-bold rounded-xl text-sm md:text-base transition-colors"
            >
              Cancel
            </button>
            <ClickBubbleEffect>
              <button
                type="submit"
                disabled={loading || analyzingImage}
                className="px-8 py-3 bg-dark-red hover:bg-dark-red-light text-white font-bold rounded-xl text-sm md:text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                {loading ? 'Submitting Report...' : 'Submit Report'}
              </button>
            </ClickBubbleEffect>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ReportForm
