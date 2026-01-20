/**
 * GPS location utilities
 */

import * as Location from 'expo-location';

/**
 * Request location permissions
 * @returns {boolean} Whether permission was granted
 */
export const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error requesting location permission:', error);
    return false;
  }
};

/**
 * Get current location
 * @returns {Object|null} Location object with latitude, longitude, or null if failed
 */
export const getCurrentLocation = async () => {
  try {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      console.log('Location permission not granted');
      return null;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
      timestamp: location.timestamp,
    };
  } catch (error) {
    console.error('Error getting location:', error);
    return null;
  }
};

/**
 * Reverse geocode coordinates to get address
 * @param {number} latitude
 * @param {number} longitude
 * @returns {string|null} Address string or null if failed
 */
export const getAddressFromCoordinates = async (latitude, longitude) => {
  try {
    const results = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (results && results.length > 0) {
      const address = results[0];
      const parts = [];

      if (address.name) parts.push(address.name);
      if (address.street) parts.push(address.street);
      if (address.city) parts.push(address.city);
      if (address.region) parts.push(address.region);
      if (address.country) parts.push(address.country);

      return parts.join(', ');
    }

    return null;
  } catch (error) {
    console.error('Error reverse geocoding:', error);
    return null;
  }
};

/**
 * Get formatted location string for results
 * @returns {string} Location string (address or coordinates or "Location unavailable")
 */
export const getFormattedLocation = async () => {
  const location = await getCurrentLocation();

  if (!location) {
    return 'Location unavailable';
  }

  const address = await getAddressFromCoordinates(
    location.latitude,
    location.longitude
  );

  if (address) {
    return address;
  }

  // Fall back to coordinates
  return `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
};
