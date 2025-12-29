/**
 * MapView Component
 * Displays an interactive map with branch location and nearby ATMs
 */

import React from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, PROVIDER_DEFAULT } from 'react-native-maps';
import { Branch, ATM } from '../types';
import { getCoordinates } from '../services/api';

interface MapViewProps {
  branch: Branch;
  atms?: ATM[];
}

const MapViewComponent: React.FC<MapViewProps> = ({ branch, atms = [] }) => {
  const branchCoords = getCoordinates(branch);
  
  // If branch has no coordinates, don't render the map
  if (!branchCoords) {
    return null;
  }
  
  // Calculate map region to show branch and nearby ATMs
  // For simplicity, we'll center on the branch with a reasonable zoom level
  // In a production app, you might want to calculate bounds to include all markers
  const region = {
    latitude: branchCoords.latitude,
    longitude: branchCoords.longitude,
    latitudeDelta: 0.02, // Zoom level - adjust as needed
    longitudeDelta: 0.02,
  };
  
  // Use Google Maps on Android, default (Apple Maps) on iOS
  const mapProvider = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;
  
  return (
    <View style={styles.container}>
      <MapView
        provider={mapProvider}
        style={styles.map}
        initialRegion={region}
        region={region}
        showsUserLocation={false}
        showsMyLocationButton={false}
      >
        {/* Branch marker - red pin */}
        <Marker
          coordinate={branchCoords}
          pinColor="#DB0011"
        />
        
        {/* ATM markers - blue pins */}
        {atms.map((atm, index) => {
          const atmCoords = getCoordinates(atm);
          if (!atmCoords) return null;
          
          return (
            <Marker
              key={atm.id || index}
              coordinate={atmCoords}
              pinColor="#0066CC"
            />
          );
        })}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 300,
    marginVertical: 16,
  },
  map: {
    flex: 1,
  },
});

export default MapViewComponent;

