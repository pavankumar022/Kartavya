// Detailed geocoding and location helper with comprehensive Nominatim fields support

export const formatAddress = (components) => {
  if (!components) return '';
  const parts = [];
  
  if (components.house_number) parts.push(components.house_number);
  if (components.road) parts.push(components.road);
  
  // Specific localities (suburb, village, neighbourhood, town, hamlet)
  const local = components.neighbourhood || components.suburb || components.village || components.town || components.hamlet;
  if (local) parts.push(local);
  
  // District / Taluk / Tehsil / County
  const district = components.city_district || components.county || components.state_district;
  if (district && district !== local && district !== components.city) parts.push(district);
  
  if (components.city && components.city !== local) parts.push(components.city);
  
  if (components.state) {
    if (components.postcode) {
      parts.push(`${components.state} - ${components.postcode}`);
    } else {
      parts.push(components.state);
    }
  }
  
  return parts.join(', ');
};

export const reverseGeocode = async (lat, lng) => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Kartavya-CivicTech-App/1.0',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!response.ok) throw new Error('Nominatim reverse geocode failed');
    const data = await response.json();

    if (!data || !data.display_name) {
      throw new Error('No address found');
    }

    const components = {
      house_number: data.address?.house_number,
      road: data.address?.road,
      neighbourhood: data.address?.neighbourhood,
      suburb: data.address?.suburb,
      village: data.address?.village,
      town: data.address?.town,
      hamlet: data.address?.hamlet,
      city_district: data.address?.city_district,
      county: data.address?.county,
      state_district: data.address?.state_district,
      city: data.address?.city,
      state: data.address?.state,
      postcode: data.address?.postcode,
      country: data.address?.country,
      latitude: lat,
      longitude: lng
    };

    return {
      formatted: formatAddress(components) || data.display_name,
      components,
      provider: 'Nominatim'
    };
  } catch (err) {
    console.warn('Reverse geocode failed:', err);
    return {
      formatted: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
      components: { latitude: lat, longitude: lng },
      provider: 'Fallback Coordinates'
    };
  }
};

export const getCurrentLocationAccurate = async () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        try {
          const addressInfo = await reverseGeocode(latitude, longitude);
          resolve({
            coordinates: { lat: latitude, lng: longitude },
            accuracy,
            address: addressInfo,
            timestamp: new Date().toISOString()
          });
        } catch {
          resolve({
            coordinates: { lat: latitude, lng: longitude },
            accuracy,
            address: { formatted: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`, components: {} },
            timestamp: new Date().toISOString()
          });
        }
      },
      (error) => {
        reject(error);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  });
};
