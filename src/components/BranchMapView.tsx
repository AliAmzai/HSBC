/**
 * BranchMapView Component
 * Displays an interactive map with all branches and ATMs
 * Uses viewport-based rendering to optimize performance
 */

import React, { useState, useMemo, useCallback } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import MapView, { Marker, Region, PROVIDER_GOOGLE, PROVIDER_DEFAULT } from 'react-native-maps';
import { Branch, ATM } from '../types';
import { getCoordinates } from '../services/api';
import MapMarkerBottomSheet from './MapMarkerBottomSheet';

export type MapFilterType = 'both' | 'branches' | 'atms';

interface BranchMapViewProps {
  branches: Branch[];
  atms?: ATM[];
  onBranchPress: (branch: Branch) => void;
  initialRegion?: Region;
  filterType?: MapFilterType;
  mapRef?: React.RefObject<MapView>;
}


const BranchMapView: React.FC<BranchMapViewProps> = ({
  branches,
  atms = [],
  onBranchPress,
  initialRegion,
  filterType = 'both',
  mapRef,
}) => {
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [selectedATM, setSelectedATM] = useState<ATM | null>(null);
  const [showBottomSheet, setShowBottomSheet] = useState<boolean>(false);

  // Calculate initial region first
  const calculatedInitialRegion = useMemo(() => {
    if (initialRegion) return initialRegion;

    const branchesWithCoords = branches
      .map((b) => getCoordinates(b))
      .filter((c): c is { latitude: number; longitude: number } => c !== null);

    if (branchesWithCoords.length === 0) {
      return {
        latitude: 51.5074, // Default to London
        longitude: -0.1278,
        latitudeDelta: 0.05, // More zoomed in default
        longitudeDelta: 0.05,
      };
    }

    // Calculate bounds
    const lats = branchesWithCoords.map((c) => c.latitude);
    const lons = branchesWithCoords.map((c) => c.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);

    const centerLat = (minLat + maxLat) / 2;
    const centerLon = (minLon + maxLon) / 2;
    // Smaller delta = more zoomed in (closer view)
    // Use a reasonable zoom level to show a good initial view
    const latDelta = Math.min(Math.max(maxLat - minLat, 0.05) * 1.5, 0.15);
    const lonDelta = Math.min(Math.max(maxLon - minLon, 0.05) * 1.5, 0.15);

    return {
      latitude: centerLat,
      longitude: centerLon,
      latitudeDelta: latDelta,
      longitudeDelta: lonDelta,
    };
  }, [branches, initialRegion]);

  const [region, setRegion] = useState<Region>(calculatedInitialRegion);

  // Update region when calculated initial region changes (e.g., when branches load)
  React.useEffect(() => {
    if (calculatedInitialRegion) {
      setRegion(calculatedInitialRegion);
    }
  }, [calculatedInitialRegion]);

  // Helper function to check if two coordinates are at the same location (within small threshold)
  const areSameLocation = useCallback((coord1: { latitude: number; longitude: number }, coord2: { latitude: number; longitude: number }): boolean => {
    const threshold = 0.0001; // Very small threshold for "same location" (~11 meters)
    return (
      Math.abs(coord1.latitude - coord2.latitude) < threshold &&
      Math.abs(coord1.longitude - coord2.longitude) < threshold
    );
  }, []);

  // Filter branches and ATMs by viewport for performance
  // Always use viewport filtering to prevent rendering too many markers
  // When filterType is 'atms', prioritize ATMs over branches at same location
  // When filterType is 'both' or 'branches', prioritize branches over ATMs at same location
  const visibleBranches = useMemo(() => {
    if (filterType === 'atms' || !region) return [];
    
    // Get ATM coordinates for filtering when showing branches
    const atmCoords = filterType === 'both' ? atms
      .map((a) => getCoordinates(a))
      .filter((c): c is { latitude: number; longitude: number } => c !== null) : [];
    
    return branches.filter((branch) => {
      const coords = getCoordinates(branch);
      if (!coords) return false;
      
      // When filterType is 'both', skip branches at ATM locations (ATMs take priority for duplicates)
      // Actually, for 'both' we want to show both, so only skip if filterType is 'atms' (already filtered above)
      // For 'branches' filter, show all branches
      
      // Check if marker is in current viewport
      const latMin = region.latitude - region.latitudeDelta / 2;
      const latMax = region.latitude + region.latitudeDelta / 2;
      const lonMin = region.longitude - region.longitudeDelta / 2;
      const lonMax = region.longitude + region.longitudeDelta / 2;
      
      return (
        coords.latitude >= latMin &&
        coords.latitude <= latMax &&
        coords.longitude >= lonMin &&
        coords.longitude <= lonMax
      );
    });
  }, [branches, filterType, region, atms]);

  const visibleATMs = useMemo(() => {
    if (filterType === 'branches' || !region) return [];
    
    // Get branch coordinates for filtering
    const branchCoords = filterType === 'atms' ? [] : branches
      .map((b) => getCoordinates(b))
      .filter((c): c is { latitude: number; longitude: number } => c !== null);
    
    return atms.filter((atm) => {
      const coords = getCoordinates(atm);
      if (!coords) return false;
      
      // When filterType is 'both', skip ATMs at branch locations (branches take priority for duplicates)
      // When filterType is 'atms', show all ATMs (don't filter by branch locations)
      if (filterType === 'both') {
        const isAtBranchLocation = branchCoords.some((branchCoord) =>
          areSameLocation(coords, branchCoord)
        );
        if (isAtBranchLocation) return false;
      }
      // For 'atms' filter, show all ATMs including those at branch locations
      
      // Check if marker is in current viewport
      const latMin = region.latitude - region.latitudeDelta / 2;
      const latMax = region.latitude + region.latitudeDelta / 2;
      const lonMin = region.longitude - region.longitudeDelta / 2;
      const lonMax = region.longitude + region.longitudeDelta / 2;
      
      return (
        coords.latitude >= latMin &&
        coords.latitude <= latMax &&
        coords.longitude >= lonMin &&
        coords.longitude <= lonMax
      );
    });
  }, [atms, filterType, region, branches, areSameLocation]);

  // Handle region changes with debouncing for performance
  const handleRegionChangeComplete = useCallback((newRegion: Region) => {
    // Update region immediately for smooth panning
    setRegion(newRegion);
  }, []);

  // Handle marker selection
  const handleBranchMarkerPress = useCallback((branch: Branch) => {
    setSelectedBranch(branch);
    setSelectedATM(null);
    setShowBottomSheet(true);
  }, []);

  const handleATMMarkerPress = useCallback((atm: ATM) => {
    setSelectedATM(atm);
    setSelectedBranch(null);
    setShowBottomSheet(true);
  }, []);

  const handleDismissBottomSheet = useCallback(() => {
    setShowBottomSheet(false);
    setSelectedBranch(null);
    setSelectedATM(null);
  }, []);

  // Use Google Maps on Android, default (Apple Maps) on iOS
  const mapProvider = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={mapProvider}
        style={styles.map}
        initialRegion={calculatedInitialRegion}
        region={region}
        onRegionChangeComplete={handleRegionChangeComplete}
        onMapReady={() => {
          // Map is ready - markers will show based on viewport
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        mapType="standard"
      >
        {/* Branch markers - red pins */}
        {visibleBranches.map((branch) => {
          const coords = getCoordinates(branch);
          if (!coords) return null;

          return (
            <Marker
              key={`branch-${branch.id}`}
              coordinate={coords}
              onPress={() => handleBranchMarkerPress(branch)}
              pinColor="#DB0011"
            />
          );
        })}

        {/* ATM markers - blue pins */}
        {visibleATMs.map((atm, index) => {
          const coords = getCoordinates(atm);
          if (!coords) return null;

          return (
            <Marker
              key={`atm-${atm.id || index}`}
              coordinate={coords}
              onPress={() => handleATMMarkerPress(atm)}
              pinColor="#0066CC"
            />
          );
        })}
      </MapView>

      <MapMarkerBottomSheet
        visible={showBottomSheet}
        onDismiss={handleDismissBottomSheet}
        branch={selectedBranch || undefined}
        atm={selectedATM || undefined}
        onBranchPress={onBranchPress}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});

export default BranchMapView;

