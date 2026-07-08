import { useState } from 'react'
import { Eye, EyeOff, User, Mail, Lock, Phone, MapPin, Building, X } from 'lucide-react'

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan',
  'Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Delhi','Jammu and Kashmir','Ladakh','Puducherry','Chandigarh',
  'Andaman and Nicobar Islands','Dadra and Nagar Haveli and Daman and Diu','Lakshadweep'
]

const RegisterModal = ({ onClose, onRegisterSuccess, onSwitchToLogin }) => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    phoneNumber: '', state: '', city: '', pincode: ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2)
      e.fullName = 'Full name must be at least 2 characters'
    if (!formData.email || !/^[^\s@]+@gmail\.com$/.test(formData.email))
      e.email = 'Please enter a valid Gmail address'
    if (!formData.password || formData.password.length < 8)
      e.password = 'Password must be at least 8 characters'
    if (formData.password !== formData.confirmPassword)
      e.confirmPassword = 'Passwords do not match'
    if (!formData.phoneNumber || !/^\+91[6-9]\d{9}$/.test(formData.phoneNumber))
      e.phoneNumber = 'Valid phone: +91 followed by 10 digits'
    if (!formData.state) e.state = 'State is required'
    if (!formData.city.trim()) e.city = 'City is required'
    if (!formData.pincode || !/^[1-9][0-9]{5}$/.test(formData.pincode))
      e.pincode = 'Enter a valid 6-digit pincode'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
      if (registeredUsers.find(u => u.email === formData.email))
        throw new Error('An account with this email already exists.')

      await new Promise(resolve => setTimeout(resolve, 1200))

      const newUser = {
        id: Date.now(),
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        phone: formData.phoneNumber,
        state: formData.state,
        city: formData.city,
        pincode: formData.pincode,
        role: 'user',
        joinDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
      }
      registeredUsers.push(newUser)
      localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers))
      localStorage.setItem('token', 'jwt-token-' + newUser.id)
      localStorage.setItem('user', JSON.stringify(newUser))
      onRegisterSuccess(newUser)
    } catch (err) {
      setErrors({ submit: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    let processed = value
    if (name === 'phoneNumber') {
      const digits = value.replace(/\D/g, '')
      if (digits.length === 0) processed = ''
      else if (digits.startsWith('91') && digits.length <= 12) processed = '+' + digits
      else if (!digits.startsWith('91') && digits.length <= 10) processed = '+91' + digits
      else if (digits.length > 12) return
    }
    setFormData(prev => ({ ...prev, [name]: processed }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const Field = ({ label, name, type = 'text', icon: Icon, placeholder, children, maxLength }) => (
    <div>
      <label className="block text-sm font-semibold text-dark-gray mb-1.5">{label}</label>
      {children || (
        <div className="relative">
          {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />}
          <input
            type={type}
            name={name}
            value={formData[name]}
            onChange={handleChange}
            placeholder={placeholder}
            maxLength={maxLength}
            className={`w-full ${Icon ? 'pl-10' : 'px-4'} pr-4 py-2.5 border-2 ${errors[name] ? 'border-red-400' : 'border-gray-200'} rounded-xl focus:border-dark-red focus:outline-none text-dark-gray placeholder-gray-400 transition-colors text-sm`}
          />
        </div>
      )}
      {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-dark-red px-6 pt-7 pb-5 text-center relative flex-shrink-0">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-2 shadow-lg">
            <span className="text-dark-red font-bold text-xl">K</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Join Kartavya</h2>
          <p className="text-white/70 text-sm mt-0.5">Be the Change Bharat Needs</p>
        </div>

        {/* Scrollable form */}
        <div className="overflow-y-auto flex-1 p-6">
          {errors.submit && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
              {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Full Name *" name="fullName" icon={User} placeholder="Enter your full name" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Email Address *" name="email" type="email" icon={Mail} placeholder="yourname@gmail.com" />
              <div>
                <label className="block text-sm font-semibold text-dark-gray mb-1.5">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="+91XXXXXXXXXX"
                    maxLength="13"
                    className={`w-full pl-10 pr-4 py-2.5 border-2 ${errors.phoneNumber ? 'border-red-400' : 'border-gray-200'} rounded-xl focus:border-dark-red focus:outline-none text-dark-gray placeholder-gray-400 transition-colors text-sm`}
                  />
                </div>
                {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-dark-gray mb-1.5">Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 8 characters"
                    className={`w-full pl-10 pr-10 py-2.5 border-2 ${errors.password ? 'border-red-400' : 'border-gray-200'} rounded-xl focus:border-dark-red focus:outline-none text-sm text-dark-gray placeholder-gray-400 transition-colors`}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark-gray">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>
              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-dark-gray mb-1.5">Confirm Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    className={`w-full pl-10 pr-10 py-2.5 border-2 ${errors.confirmPassword ? 'border-red-400' : 'border-gray-200'} rounded-xl focus:border-dark-red focus:outline-none text-sm text-dark-gray placeholder-gray-400 transition-colors`}
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark-gray">
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            {/* Location */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-dark-gray mb-1.5">State *</label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-2.5 border-2 ${errors.state ? 'border-red-400' : 'border-gray-200'} rounded-xl focus:border-dark-red focus:outline-none text-dark-gray text-sm bg-white transition-colors`}
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark-gray mb-1.5">City *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text" name="city" value={formData.city} onChange={handleChange}
                    placeholder="Your city"
                    className={`w-full pl-10 pr-4 py-2.5 border-2 ${errors.city ? 'border-red-400' : 'border-gray-200'} rounded-xl focus:border-dark-red focus:outline-none text-dark-gray placeholder-gray-400 text-sm transition-colors`}
                  />
                </div>
                {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark-gray mb-1.5">Pincode *</label>
                <input
                  type="text" name="pincode" value={formData.pincode} onChange={handleChange}
                  placeholder="6-digit pincode" maxLength="6"
                  className={`w-full px-4 py-2.5 border-2 ${errors.pincode ? 'border-red-400' : 'border-gray-200'} rounded-xl focus:border-dark-red focus:outline-none text-dark-gray placeholder-gray-400 text-sm transition-colors`}
                />
                {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <input type="checkbox" id="terms" required className="mt-1 w-4 h-4 accent-dark-red" />
              <label htmlFor="terms" className="text-sm text-gray-600">
                I agree to the <button type="button" className="text-dark-red font-semibold hover:underline">Terms of Service</button> and <button type="button" className="text-dark-red font-semibold hover:underline">Privacy Policy</button>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-dark-red text-white py-3 rounded-xl font-semibold hover:bg-dark-red-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Creating Account...
                </span>
              ) : 'Create Account'}
            </button>

            <p className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <button type="button" onClick={onSwitchToLogin} className="text-dark-red font-semibold hover:underline">
                Sign in
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RegisterModal
