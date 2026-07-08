import { useState, useEffect } from 'react'
import { MapPin, Navigation, Loader, CheckCircle, Map } from 'lucide-react'
import { reverseGeocode, formatAddress } from '../utils/locationService'

const LocationPicker = ({ onLocationSelect, initialLocation = null }) => {
  const [currentLocation, setCurrentLocation] = useState(initialLocation)
  const [loading, setLoading] = useState(false)
  const [showMap, setShowMap] = useState(false)
  const [mapCenter, setMapCenter] = useState({ lat: 12.9716, lng: 77.5946 }) // Default to Bangalore
  const [selectedCoords, setSelectedCoords] = useState(null)

  useEffect(() => {
    if (initialLocation) {
      setCurrentLocation(initialLocation)
      setMapCenter(initialLocation.coordinates)
    }
  }, [initialLocation])

  const handleGetGPSLocation = async () => {
    setLoading(true)

    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude
          const lng = position.coords.longitude

          let addressInfo
          try {
            addressInfo = await reverseGeocode(lat, lng)
          } catch (addressErr) {
            console.warn('Address lookup failed:', addressErr)
            addressInfo = {
              formatted: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
              components: {}
            }
          }

          const locationData = {
            coordinates: { lat, lng },
            accuracy: position.coords.accuracy,
            address: addressInfo,
            timestamp: new Date().toISOString(),
            source: 'gps'
          }

          setCurrentLocation(locationData)
          setMapCenter({ lat, lng })
          onLocationSelect(locationData)

        } catch (err) {
          console.error('Error processing location:', err)
          alert('Failed to process location data. Please try again.')
        } finally {
          setLoading(false)
        }
      },
      (error) => {
        console.error('Geolocation error:', error)
        setLoading(false)
        let errorMessage = 'Failed to get location.'
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied. Please enable location services.'
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.'
            break
          case error.TIMEOUT:
            errorMessage = 'The request to get user location timed out.'
            break
          default:
            errorMessage = 'An unknown error occurred.'
        }
        alert(errorMessage)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    )
  }

  const handleMapClick = async (lat, lng) => {
    setSelectedCoords({ lat, lng })
    setLoading(true)

    try {
      const addressInfo = await reverseGeocode(lat, lng)

      const locationData = {
        coordinates: { lat, lng },
        address: addressInfo,
        accuracy: 5,
        timestamp: new Date().toISOString(),
        source: 'manual'
      }

      setCurrentLocation(locationData)
      onLocationSelect(locationData)
    } catch (err) {
      console.warn('Failed to get address for selected location:', err)
    } finally {
      setLoading(false)
    }
  }

  const EnhancedMap = () => {
    const [mapLoaded, setMapLoaded] = useState(false)
    const [mapType, setMapType] = useState('satellite')
    const [zoom, setZoom] = useState(15)

    useEffect(() => {
      setMapLoaded(true)
    }, [])

    return (
      <div className="relative w-full h-80 bg-gray-100 rounded-xl overflow-hidden border border-orange-primary/20">
        {/* Map Type Controls */}
        <div className="absolute top-2 left-2 z-10 flex space-x-1">
          {['satellite', 'street', 'hybrid'].map((type) => (
            <button
              type="button"
              key={type}
              onClick={() => setMapType(type)}
              className={`px-2 py-1 text-xs font-semibold rounded ${mapType === type
                  ? 'bg-dark-red text-white'
                  : 'bg-black/70 text-white hover:bg-black/90'
                }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>

        {/* Zoom Controls */}
        <div className="absolute top-2 right-2 z-10 flex flex-col space-y-1">
          <button
            type="button"
            onClick={() => setZoom(Math.min(zoom + 1, 18))}
            className="w-8 h-8 bg-black/70 text-white hover:bg-black/90 rounded-lg flex items-center justify-center text-lg font-bold"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom(Math.max(zoom - 1, 8))}
            className="w-8 h-8 bg-black/70 text-white hover:bg-black/90 rounded-lg flex items-center justify-center text-lg font-bold"
          >
            −
          </button>
        </div>

        {!mapLoaded ? (
          <div className="flex items-center justify-center h-full">
            <Loader className="w-6 h-6 animate-spin text-dark-red" />
            <span className="ml-2 text-gray-500 font-medium">Loading map...</span>
          </div>
        ) : (
          <div className="relative w-full h-full">
            <div
              className="w-full h-full cursor-crosshair relative"
              style={{
                backgroundImage: mapType === 'satellite'
                  ? `url("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${Math.floor((1 - Math.log(Math.tan(mapCenter.lat * Math.PI / 180) + 1 / Math.cos(mapCenter.lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom))}/${Math.floor((mapCenter.lng + 180) / 360 * Math.pow(2, zoom))}")`
                  : mapType === 'hybrid'
                    ? `url("https://mt1.google.com/vt/lyrs=y&x=${Math.floor((mapCenter.lng + 180) / 360 * Math.pow(2, zoom))}&y=${Math.floor((1 - Math.log(Math.tan(mapCenter.lat * Math.PI / 180) + 1 / Math.cos(mapCenter.lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom))}&z=${zoom}")`
                    : `url("https://tile.openstreetmap.org/${zoom}/${Math.floor((mapCenter.lng + 180) / 360 * Math.pow(2, zoom))}/${Math.floor((1 - Math.log(Math.tan(mapCenter.lat * Math.PI / 180) + 1 / Math.cos(mapCenter.lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom))}.png")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const x = e.clientX - rect.left
                const y = e.clientY - rect.top

                const latRange = 180 / Math.pow(2, zoom - 8)
                const lngRange = 360 / Math.pow(2, zoom - 8)

                const lat = mapCenter.lat + (latRange * (rect.height / 2 - y) / rect.height)
                const lng = mapCenter.lng + (lngRange * (x - rect.width / 2) / rect.width)

                handleMapClick(lat, lng)
              }}
            >
              {/* Center Crosshair */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div className="w-6 h-6 relative">
                  <div className="absolute top-1/2 left-0 w-full h-0.5 bg-dark-red transform -translate-y-1/2"></div>
                  <div className="absolute left-1/2 top-0 w-0.5 h-full bg-dark-red transform -translate-x-1/2"></div>
                  <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-dark-red rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
                </div>
              </div>

              {/* Selected Marker */}
              {selectedCoords && (
                <div
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ left: '50%', top: '50%' }}
                >
                  <div className="relative">
                    <MapPin className="w-8 h-8 text-orange-primary drop-shadow-lg" />
                    <div className="absolute -bottom-1 left-1/2 w-3 h-3 bg-orange-primary rounded-full transform -translate-x-1/2 animate-ping"></div>
                  </div>
                </div>
              )}
            </div>

            {/* Map Overlay Info */}
            <div className="absolute bottom-2 left-2 bg-white/95 text-dark-gray border border-orange-primary/20 text-xs px-2.5 py-1.5 rounded-lg max-w-[200px] shadow-md font-medium">
              <div className="font-bold text-dark-red">📍 Interactive Map</div>
              <div className="text-gray-500 text-[10px]">Click anywhere to pick coordinates</div>
            </div>

            {/* Coordinates Display */}
            <div className="absolute bottom-2 right-2 bg-white/95 text-dark-gray border border-orange-primary/20 text-xs px-2.5 py-1.5 rounded-lg shadow-md font-medium">
              <div className="font-semibold text-orange-primary">🌐 GPS Coordinates</div>
              <div>Lat: {mapCenter.lat.toFixed(6)}</div>
              <div>Lng: {mapCenter.lng.toFixed(6)}</div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Current Location Display */}
      {currentLocation && (
        <div className="bg-beige-light border-2 border-orange-primary/20 rounded-2xl p-4 space-y-2 animate-fade-in">
          <div className="flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-dark-gray font-bold text-sm">📍 Selected Location Details</h4>
              <p className="text-gray-600 text-xs md:text-sm mt-1 leading-relaxed">
                {currentLocation.address?.formatted || formatAddress(currentLocation.address?.components)}
              </p>
              <p className="text-gray-400 text-[10px] mt-1 font-mono">
                Lat: {currentLocation.coordinates.lat.toFixed(6)}, Lng: {currentLocation.coordinates.lng.toFixed(6)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleGetGPSLocation}
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 p-3 bg-dark-red hover:bg-dark-red-light text-white rounded-xl font-semibold transition-all shadow-md disabled:opacity-50 text-sm"
        >
          {loading ? (
            <Loader className="w-4 h-4 animate-spin" />
          ) : (
            <Navigation className="w-4 h-4" />
          )}
          <span>Get Device Location</span>
        </button>

        <button
          type="button"
          onClick={() => setShowMap(!showMap)}
          className="flex-1 flex items-center justify-center gap-2 p-3 bg-beige-light text-dark-gray hover:bg-white border-2 border-orange-primary/20 rounded-xl font-semibold transition-all shadow-sm text-sm"
        >
          <Map className="w-4 h-4" />
          <span>{showMap ? 'Hide Map Picker' : 'Select on Interactive Map'}</span>
        </button>
      </div>

      {showMap && (
        <div className="bg-white border border-gray-100 rounded-2xl p-3 shadow-md space-y-3 animate-slide-up">
          <h4 className="text-dark-gray font-bold text-sm">Click Map to Pin Location</h4>
          <EnhancedMap />
        </div>
      )}
    </div>
  )
}

export default LocationPicker
