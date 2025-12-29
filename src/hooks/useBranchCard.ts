/**
 * Custom hook for BranchCard component
 * Handles branch data processing, distance calculation, and status determination
 */

import { useMemo } from 'react';
import { Branch } from '../types';
import { formatAddress, isBranchOpenNow, calculateDistance, formatDistance } from '../utils/helpers';
import { getCoordinates } from '../services/api';

interface UseBranchCardProps {
  branch: Branch;
  userLocation?: { latitude: number; longitude: number } | null;
}

interface UseBranchCardReturn {
  address: string;
  branchName: string;
  branchCoords: { latitude: number; longitude: number } | null;
  isOpen: boolean | null;
  distanceText: string | null;
  availabilityText: string;
}

export const useBranchCard = ({ branch, userLocation }: UseBranchCardProps): UseBranchCardReturn => {
  // Format address
  const address = useMemo(() => formatAddress(branch), [branch]);

  // Get branch name with fallback
  const branchName = useMemo(() => branch.name || 'Branch Name Not Available', [branch.name]);

  // Get coordinates
  const branchCoords = useMemo(() => getCoordinates(branch), [branch]);

  // Check if branch is currently open
  const isOpen = useMemo(() => isBranchOpenNow(branch), [branch]);

  // Calculate distance if user location is available
  const distanceText = useMemo(() => {
    if (!userLocation || !branchCoords) {
      return null;
    }
    const distance = calculateDistance(
      userLocation,
      { latitude: branchCoords.latitude, longitude: branchCoords.longitude }
    );
    return formatDistance(distance);
  }, [userLocation, branchCoords]);

  // Get availability text (e.g., "Monday - Friday")
  const availabilityText = useMemo(() => {
    if (!branch.workingHours || typeof branch.workingHours === 'string') {
      return '';
    }
    const days = Object.keys(branch.workingHours);
    if (days.length === 0) {
      return '';
    }
    // Format days nicely (e.g., "Monday - Friday")
    if (days.length === 5 && days.includes('Monday') && days.includes('Friday')) {
      return 'Monday - Friday';
    }
    // For other cases, show range if sequential, otherwise join with commas
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const sortedDays = days.sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b));
    if (sortedDays.length === 2) {
      return `${sortedDays[0]} - ${sortedDays[1]}`;
    }
    return sortedDays.join(', ');
  }, [branch.workingHours]);

  return {
    address,
    branchName,
    branchCoords,
    isOpen,
    distanceText,
    availabilityText,
  };
};

