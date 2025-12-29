/**
 * BranchMapScreen
 * Screen displaying the map view with branches and ATMs
 */

import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import MapView from 'react-native-maps';
import * as Location from 'expo-location';
import { RootStackParamList, MainTabParamList } from '../types';
import { Branch, ATM } from '../types';
import { fetchBranches, fetchATMs } from '../services/api';
import { applyFilters } from '../utils/helpers';
import BranchMapView, { MapFilterType } from '../components/BranchMapView';
import MapFilterBottomSheet from '../components/MapFilterBottomSheet';
import SearchBar from '../components/SearchBar';
import { ActivityIndicator, Text, Button, IconButton, FAB } from 'react-native-paper';

type BranchMapScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'BranchMap'>,
  StackNavigationProp<RootStackParamList>
>;

interface BranchMapScreenProps {
  navigation: BranchMapScreenNavigationProp;
  route: RouteProp<MainTabParamList, 'BranchMap'>;
}

const BranchMapScreen: React.FC<BranchMapScreenProps> = ({ navigation }) => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [atms, setAtms] = useState<ATM[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [showFilterSheet, setShowFilterSheet] = useState<boolean>(false);
  const [filterType, setFilterType] = useState<MapFilterType>('both');
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row' }}>
          <IconButton
            icon="filter-variant"
            iconColor="#fff"
            size={24}
            onPress={() => setShowFilterSheet(true)}
          />
          <IconButton
            icon={showSearch ? 'close' : 'magnify'}
            iconColor="#fff"
            size={24}
            onPress={() => setShowSearch(!showSearch)}
          />
        </View>
      ),
    });
  }, [navigation, showSearch]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [branchesData, atmsData] = await Promise.all([
        fetchBranches(),
        fetchATMs().catch((err) => {
          console.warn('Failed to load ATMs:', err);
          return [];
        }),
      ]);
      
      setBranches(branchesData);
      setAtms(atmsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredBranches = React.useMemo(() => {
    return applyFilters(branches, searchQuery, selectedCity);
  }, [branches, searchQuery, selectedCity]);

  const handleBranchPress = (branch: Branch) => {
    navigation.navigate('BranchDetail', { branch });
  };

  const handleMyLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Location permission not granted');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000
        );
      }
    } catch (err) {
      console.error('Error getting location:', err);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#DB0011" />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <Button mode="contained" onPress={loadData} style={styles.retryButton}>
            Retry
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {showSearch && (
        <SearchBar 
          value={searchQuery} 
          onChangeText={setSearchQuery}
          branches={branches}
          selectedCity={selectedCity}
          onCityChange={setSelectedCity}
        />
      )}
      
      <BranchMapView
        branches={filteredBranches}
        atms={atms}
        onBranchPress={handleBranchPress}
        filterType={filterType}
        mapRef={mapRef}
      />

      <FAB
        icon="crosshairs-gps"
        style={styles.locationFab}
        onPress={handleMyLocation}
        color="#fff"
      />

      <MapFilterBottomSheet
        visible={showFilterSheet}
        onDismiss={() => setShowFilterSheet(false)}
        selectedFilter={filterType}
        onFilterChange={setFilterType}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
    margin: 20,
  },
  retryButton: {
    backgroundColor: '#DB0011',
    margin: 20,
  },
  locationFab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 80,
    backgroundColor: '#DB0011',
  },
});

export default BranchMapScreen;

