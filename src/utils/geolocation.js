// Geolocation utility - simplified and more reliable

export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          const location = await reverseGeocode(latitude, longitude);
          resolve(location);
        } catch (error) {
          // Fallback: return coordinates if geocoding fails
          resolve(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
        }
      },
      (error) => {
        let errorMessage = 'Please enter manually';
        switch(error.code) {
          case 1: errorMessage = 'Permission denied'; break;
          case 2: errorMessage = 'Location unavailable'; break;
          case 3: errorMessage = 'Request timeout'; break;
        }
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  });
};

const reverseGeocode = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`,
      { headers: { 'Accept': 'application/json' } }
    );
    
    if (!response.ok) throw new Error('Geocoding failed');
    
    const data = await response.json();
    if (!data || !data.address) throw new Error('No address');
    
    const addr = data.address;
    let location = addr.city || addr.town || addr.village || addr.county || '';
    
    if (addr.state) {
      location += location ? `, ${addr.state}` : addr.state;
    } else if (addr.country) {
      location += location ? `, ${addr.country}` : addr.country;
    }
    
    if (!location) throw new Error('No location');
    return location;
  } catch (error) {
    throw error;
  }
};
