/**
 * API Service for HSBC Branch Finder
 * Handles all API calls to fetch branches and ATMs
 */

import { Branch, ATM } from '../types';

// API base URL
const API_BASE_URL = 'https://europe-west1-proto-rn-frbs-4242.cloudfunctions.net/dev_task';

// Raw API response types (matching the actual API structure)
interface ApiBranchResponse {
  meta?: {
    LastUpdated?: string;
    TotalResults?: number;
    Agreement?: string;
    License?: string;
    TermsOfUse?: string;
  };
  data?: Array<{
    Brand?: Array<{
      BrandName?: string;
      Branch?: ApiBranch[];
    }>;
  }>;
}

interface ApiBranch {
  Identification?: string;
  Name?: string;
  PostalAddress?: {
    BuildingNumber?: string;
    StreetName?: string;
    TownName?: string;
    CountrySubDivision?: string[];
    Country?: string;
    PostCode?: string;
    GeoLocation?: {
      GeographicCoordinates?: {
        Latitude?: string;
        Longitude?: string;
      };
    };
  };
  Availability?: {
    StandardAvailability?: {
      Day?: Array<{
        Name?: string;
        OpeningHours?: Array<{
          OpeningTime?: string;
          ClosingTime?: string;
        }>;
      }>;
    };
  };
  ContactInfo?: Array<{
    ContactType?: string;
    ContactContent?: string;
  }>;
  [key: string]: any;
}

/**
 * Transforms an API branch object to our Branch interface format
 */
const transformApiBranchToBranch = (apiBranch: ApiBranch): Branch => {
  const name = apiBranch.Name || 'Branch Name Not Available';
  const id = apiBranch.Identification;
  
  // Extract address components
  const postalAddress = apiBranch.PostalAddress || {};
  const buildingNumber = postalAddress.BuildingNumber?.trim() || '';
  const streetName = postalAddress.StreetName?.trim() || '';
  const townName = postalAddress.TownName || '';
  const postcode = postalAddress.PostCode || '';
  const countrySubDivision = postalAddress.CountrySubDivision?.[0] || '';
  const country = postalAddress.Country || '';
  
  // Build address string
  const addressParts = [
    buildingNumber && streetName ? `${buildingNumber} ${streetName}` : buildingNumber || streetName,
    townName,
    countrySubDivision,
    postcode,
    country,
  ].filter(Boolean);
  const address = addressParts.join(', ') || 'Address not available';
  
  // Extract coordinates (they're strings in the API!)
  const geoLocation = postalAddress.GeoLocation?.GeographicCoordinates;
  const latStr = geoLocation?.Latitude;
  const lonStr = geoLocation?.Longitude;
  const lat = latStr ? parseFloat(latStr) : undefined;
  const lon = lonStr ? parseFloat(lonStr) : undefined;
  
  // Extract phone from ContactInfo
  const phoneContact = apiBranch.ContactInfo?.find(contact => contact.ContactType === 'Phone');
  const phone = phoneContact?.ContactContent;
  
  // Transform working hours
  const workingHours = apiBranch.Availability?.StandardAvailability?.Day;
  let formattedWorkingHours: { [key: string]: string } | undefined;
  
  if (workingHours && workingHours.length > 0) {
    formattedWorkingHours = {};
    workingHours.forEach((day) => {
      const dayName = day.Name;
      if (dayName && day.OpeningHours && day.OpeningHours.length > 0) {
        const hours = day.OpeningHours.map(h => {
          const open = h.OpeningTime || '';
          const close = h.ClosingTime || '';
          return `${open} - ${close}`;
        }).join(', ');
        if (hours) {
          formattedWorkingHours[dayName] = hours;
        }
      }
    });
  }
  
  return {
    id,
    name,
    address,
    city: townName,
    postcode,
    country,
    lat,
    lon,
    coordinates: lat !== undefined && lon !== undefined ? { lat, lon } : undefined,
    workingHours: formattedWorkingHours,
    phone,
    // Keep raw API data for reference
    _raw: apiBranch,
  };
};

/**
 * Fetches all bank branches from the API
 * @returns Promise resolving to an array of Branch objects
 */
export const fetchBranches = async (): Promise<Branch[]> => {
  try {
    console.log('Fetching branches from:', `${API_BASE_URL}/branches`);
    const response = await fetch(`${API_BASE_URL}/branches`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch branches: ${response.status} ${response.statusText}`);
    }
    
    const responseData: ApiBranchResponse = await response.json();
    
    // Log raw API response structure
    console.log('=== API Response Structure ===');
    console.log('Has data array?', Array.isArray(responseData.data));
    console.log('Data array length:', responseData.data?.length || 0);
    
    // Extract branches from nested structure: data[0].Brand[0].Branch[]
    let apiBranches: ApiBranch[] = [];
    
    if (responseData.data && Array.isArray(responseData.data) && responseData.data.length > 0) {
      // Iterate through all data entries (usually just one)
      responseData.data.forEach((dataEntry) => {
        if (dataEntry.Brand && Array.isArray(dataEntry.Brand)) {
          // Iterate through all brands (usually just one)
          dataEntry.Brand.forEach((brand) => {
            if (brand.Branch && Array.isArray(brand.Branch)) {
              apiBranches = apiBranches.concat(brand.Branch);
            }
          });
        }
      });
    }
    
    console.log('Extracted API branches count:', apiBranches.length);
    
    if (apiBranches.length > 0) {
      console.log('Sample API branch:', JSON.stringify(apiBranches[0], null, 2));
    }
    
    // Transform API branches to our Branch format
    const branches: Branch[] = apiBranches.map(transformApiBranchToBranch);
    
    console.log('=== Transformed Branches ===');
    console.log('Total branches:', branches.length);
    if (branches.length > 0) {
      console.log('Sample transformed branch:', JSON.stringify(branches[0], null, 2));
    }
    
    return branches;
  } catch (error) {
    console.error('Error fetching branches:', error);
    throw error;
  }
};

/**
 * Transforms an API ATM object to our ATM interface format
 */
const transformApiATMToATM = (apiATM: any): ATM => {
  const id = apiATM.Identification;
  
  // Extract location data - ATMs use Location.PostalAddress structure
  const location = apiATM.Location || {};
  const postalAddress = location.PostalAddress || {};
  const siteName = location.Site?.Name || '';
  const streetName = postalAddress.StreetName || '';
  const townName = postalAddress.TownName || '';
  const postcode = postalAddress.PostCode || '';
  const country = postalAddress.Country || '';
  
  // Use site name as ATM name if available
  const name = siteName || 'ATM';
  
  // Build address string
  const addressParts = [
    streetName,
    townName,
    postcode,
    country,
  ].filter(Boolean);
  const address = addressParts.join(', ') || 'Address not available';
  
  // Extract coordinates from Location.PostalAddress.GeoLocation
  const geoLocation = postalAddress.GeoLocation?.GeographicCoordinates;
  const latStr = geoLocation?.Latitude;
  const lonStr = geoLocation?.Longitude;
  const lat = latStr ? parseFloat(latStr) : undefined;
  const lon = lonStr ? parseFloat(lonStr) : undefined;
  
  return {
    id,
    name,
    address,
    lat,
    lon,
    coordinates: lat !== undefined && lon !== undefined ? { lat, lon } : undefined,
    _raw: apiATM,
  };
};

/**
 * Fetches all ATMs from the API
 * @returns Promise resolving to an array of ATM objects
 */
export const fetchATMs = async (): Promise<ATM[]> => {
  try {
    console.log('Fetching ATMs from:', `${API_BASE_URL}/atms`);
    const response = await fetch(`${API_BASE_URL}/atms`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch ATMs: ${response.status} ${response.statusText}`);
    }
    
    const data: any = await response.json();
    
    console.log('=== ATMs API Response Structure ===');
    console.log('Has data array?', Array.isArray(data.data));
    
    // Handle different response structures (similar to branches)
    let apiATMs: any[] = [];
    
    if (data.data && Array.isArray(data.data) && data.data.length > 0) {
      // Similar structure to branches: data[0].Brand[0].ATM[]
      data.data.forEach((dataEntry: any) => {
        if (dataEntry.Brand && Array.isArray(dataEntry.Brand)) {
          dataEntry.Brand.forEach((brand: any) => {
            if (brand.ATM && Array.isArray(brand.ATM)) {
              apiATMs = apiATMs.concat(brand.ATM);
            }
          });
        }
      });
    } else if (Array.isArray(data)) {
      apiATMs = data;
    } else if (data.atms && Array.isArray(data.atms)) {
      apiATMs = data.atms;
    } else {
      console.warn('Unexpected ATMs API response structure:', JSON.stringify(data, null, 2).substring(0, 500));
      return [];
    }
    
    console.log('Extracted API ATMs count:', apiATMs.length);
    
    // Transform API ATMs to our ATM format
    const atms: ATM[] = apiATMs.map(transformApiATMToATM).filter((atm) => {
      // Only include ATMs with valid coordinates
      return atm.coordinates || (atm.lat !== undefined && atm.lon !== undefined);
    });
    
    console.log('Transformed ATMs count:', atms.length);
    
    return atms;
  } catch (error) {
    console.error('Error fetching ATMs:', error);
    throw error;
  }
};

/**
 * Helper function to normalize coordinates from various formats
 * Handles both { coordinates: { lat, lon } } and { lat, lon } formats
 */
export const getCoordinates = (item: Branch | ATM): { latitude: number; longitude: number } | null => {
  // Check if coordinates are in a nested object
  if (item.coordinates && typeof item.coordinates === 'object' && 'lat' in item.coordinates && 'lon' in item.coordinates) {
    return {
      latitude: item.coordinates.lat,
      longitude: item.coordinates.lon,
    };
  }
  
  // Check if lat/lon are direct properties
  if (typeof item.lat === 'number' && typeof item.lon === 'number') {
    return {
      latitude: item.lat,
      longitude: item.lon,
    };
  }
  
  return null;
};
