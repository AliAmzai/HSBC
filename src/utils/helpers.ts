/**
 * Helper utility functions for formatting and processing data
 */

import { Branch, WorkingHours, ATM, Coordinates } from '../types';

// Re-export ActiveFilter type
export interface ActiveFilter {
  type: 'search' | 'city' | 'radius';
  label: string;
  value: string | number;
}

/**
 * Formats working hours into a readable string
 * Handles both object and string formats
 */
export const formatWorkingHours = (workingHours?: WorkingHours | string): string => {
  if (!workingHours) {
    return 'Hours not available';
  }
  
  // If it's already a string, return it
  if (typeof workingHours === 'string') {
    return workingHours;
  }
  
  // If it's an object, format it nicely
  const entries = Object.entries(workingHours);
  if (entries.length === 0) {
    return 'Hours not available';
  }
  
  // Format as "Day: Hours" or "Day Range: Hours"
  return entries.map(([day, hours]) => `${day}: ${hours}`).join('\n');
};

/**
 * Formats a full address string from branch data
 */
export const formatAddress = (branch: Branch): string => {
  const parts = [
    branch.address,
    branch.city,
    branch.postcode,
    branch.country,
  ].filter(Boolean);
  
  return parts.join(', ') || 'Address not available';
};

/**
 * Filters branches by search query (prioritizes address, then name)
 */
export const filterBranchesByName = (branches: Branch[], searchQuery: string): Branch[] => {
  if (!searchQuery.trim()) {
    return branches;
  }
  
  const query = searchQuery.toLowerCase().trim();
  return branches.filter((branch) => {
    // First check address
    const address = formatAddress(branch).toLowerCase();
    if (address.includes(query)) {
      return true;
    }
    
    // Then check name
    if (branch.name && typeof branch.name === 'string') {
      return branch.name.toLowerCase().includes(query);
    }
    
    return false;
  });
};

/**
 * Filters branches by city
 */
export const filterBranchesByCity = (branches: Branch[], city: string | null): Branch[] => {
  if (!city) {
    return branches;
  }
  
  return branches.filter((branch) => {
    return branch.city?.toLowerCase().trim() === city.toLowerCase().trim();
  });
};

/**
 * Filters ATMs by search query (prioritizes address, then name)
 */
export const filterATMsBySearch = (atms: ATM[], searchQuery: string): ATM[] => {
  if (!searchQuery.trim()) {
    return atms;
  }
  
  const query = searchQuery.toLowerCase().trim();
  return atms.filter((atm) => {
    // First check address
    const address = (atm.address || '').toLowerCase();
    if (address.includes(query)) {
      return true;
    }
    
    // Then check name
    if (atm.name && typeof atm.name === 'string') {
      return atm.name.toLowerCase().includes(query);
    }
    
    return false;
  });
};

/**
 * Filters items by radius from user location
 */
export const filterByRadius = <T extends { lat?: number; lon?: number; coordinates?: Coordinates }>(
  items: T[],
  userLocation: { latitude: number; longitude: number } | null,
  radiusKm: number | null
): T[] => {
  if (!userLocation || !radiusKm || radiusKm <= 0) {
    return items;
  }
  
  return items.filter((item) => {
    const coords = item.coordinates 
      ? { latitude: item.coordinates.lat, longitude: item.coordinates.lon }
      : (item.lat !== undefined && item.lon !== undefined)
        ? { latitude: item.lat, longitude: item.lon }
        : null;
    
    if (!coords) return false;
    
    const distance = calculateDistance(userLocation, coords);
    return distance <= radiusKm;
  });
};


/**
 * Combines multiple filters for branches
 */
export const applyFilters = (
  branches: Branch[],
  searchQuery: string,
  selectedCity: string | null,
  userLocation?: { latitude: number; longitude: number } | null,
  radiusKm?: number | null
): Branch[] => {
  let filtered = branches;
  
  // Apply search filter (address first, then name)
  if (searchQuery.trim()) {
    filtered = filterBranchesByName(filtered, searchQuery);
  }
  
  // Apply city filter
  if (selectedCity) {
    filtered = filterBranchesByCity(filtered, selectedCity);
  }
  
  // Apply radius filter
  if (userLocation && radiusKm && radiusKm > 0) {
    filtered = filterByRadius(filtered, userLocation, radiusKm);
  }
  
  return filtered;
};

/**
 * Calculates distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export const calculateDistance = (
  coord1: { latitude: number; longitude: number },
  coord2: { latitude: number; longitude: number }
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(coord2.latitude - coord1.latitude);
  const dLon = toRad(coord2.longitude - coord1.longitude);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.latitude)) *
      Math.cos(toRad(coord2.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance;
};

/**
 * Converts degrees to radians
 */
const toRad = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * Formats distance as a human-readable string
 */
export const formatDistance = (distanceInKm: number): string => {
  if (distanceInKm < 1) {
    return `${Math.round(distanceInKm * 1000)}m`;
  }
  return `${distanceInKm.toFixed(1)}km`;
};

/**
 * Checks if a branch is currently open based on working hours
 */
export const isBranchOpenNow = (branch: Branch): boolean | null => {
  if (!branch.workingHours || typeof branch.workingHours === 'string') {
    return null; // Can't determine without structured data
  }
  
  const now = new Date();
  // Get day name in English (Sunday = 0, Monday = 1, etc.)
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDay = dayNames[now.getDay()];
  const currentTime = now.toTimeString().slice(0, 5); // HH:MM format (24-hour)
  
  const dayHours = branch.workingHours[currentDay];
  if (!dayHours) {
    return null; // No hours for today
  }
  
  // Parse time range (e.g., "09:30 - 16:30")
  // Handle multiple ranges separated by commas
  const timeRanges = dayHours.split(',').map(range => range.trim());
  
  for (const range of timeRanges) {
    const [openTime, closeTime] = range.split(' - ').map(t => t.trim());
    if (openTime && closeTime) {
      // Compare times as strings (works for 24-hour format)
      if (currentTime >= openTime && currentTime <= closeTime) {
        return true;
      }
    }
  }
  
  return false;
};

