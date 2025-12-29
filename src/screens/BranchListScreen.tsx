/**
 * BranchListScreen
 * Main screen displaying a list of all bank branches with search functionality
 */

import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator } from 'react-native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import * as Location from 'expo-location';
import { RootStackParamList, MainTabParamList } from '../types';
import { Branch } from '../types';
import { fetchBranches } from '../services/api';
import { applyFilters, filterByRadius, ActiveFilter } from '../utils/helpers';
import BranchCard from '../components/BranchCard';
import SearchBar from '../components/SearchBar';
import ActiveFilters from '../components/ActiveFilters';
import { Text, Button, IconButton } from 'react-native-paper';

type BranchListScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'BranchList'>,
  StackNavigationProp<RootStackParamList>
>;

interface BranchListScreenProps {
  navigation: BranchListScreenNavigationProp;
  route: RouteProp<MainTabParamList, 'BranchList'>;
}

const BranchListScreen: React.FC<BranchListScreenProps> = ({ navigation }) => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [radiusKm, setRadiusKm] = useState<number | null>(null);

  // Fetch branches and ATMs on component mount
  useEffect(() => {
    loadData();
    requestLocationPermission();
  }, []);

  // Request location permission and get user's location
  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      }
    } catch (err) {
      console.warn('Error getting user location:', err);
      // Silently fail - distance won't be shown
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchBranches();
      setBranches(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load branches');
      console.error('Error loading branches:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter branches based on search query, city, and radius (memoized for performance)
  const filteredBranches = useMemo(() => {
    return applyFilters(branches, searchQuery, selectedCity, userLocation, radiusKm);
  }, [branches, searchQuery, selectedCity, userLocation, radiusKm]);

  // Build active filters list
  const activeFilters = useMemo((): ActiveFilter[] => {
    const filters: ActiveFilter[] = [];
    if (searchQuery.trim()) {
      filters.push({ type: 'search', label: `Search: ${searchQuery}`, value: searchQuery });
    }
    if (selectedCity) {
      filters.push({ type: 'city', label: `City: ${selectedCity}`, value: selectedCity });
    }
    if (radiusKm && radiusKm > 0) {
      filters.push({ type: 'radius', label: `Within ${radiusKm}km`, value: radiusKm });
    }
    return filters;
  }, [searchQuery, selectedCity, radiusKm]);

  const handleRemoveFilter = (filter: ActiveFilter) => {
    switch (filter.type) {
      case 'search':
        setSearchQuery('');
        break;
      case 'city':
        setSelectedCity(null);
        break;
      case 'radius':
        setRadiusKm(null);
        break;
    }
  };

  const handleBranchPress = (branch: Branch) => {
    navigation.navigate('BranchDetail', { branch });
  };

  const renderBranchItem = ({ item }: { item: Branch }) => (
    <BranchCard 
      branch={item} 
      onPress={() => handleBranchPress(item)} 
      userLocation={userLocation}
    />
  );

  // Update navigation header
  useEffect(() => {
    navigation.setOptions({
      title: 'HSBC Branches',
      headerRight: () => (
        <IconButton
          icon={showSearch ? 'close' : 'magnify'}
          iconColor="#fff"
          size={24}
          onPress={() => setShowSearch(!showSearch)}
        />
      ),
    });
  }, [navigation, showSearch]);

  // Loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#DB0011" />
          <Text style={styles.loadingText}>Loading branches...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <Button mode="contained" onPress={loadData} style={styles.retryButton}>
            Retry
          </Button>
        </View>
      </View>
    );
  }

  // Main content
  return (
    <View style={styles.container}>
      {showSearch && (
        <SearchBar 
          value={searchQuery} 
          onChangeText={setSearchQuery}
          branches={branches}
          selectedCity={selectedCity}
          onCityChange={setSelectedCity}
          userLocation={userLocation}
          radiusKm={radiusKm}
          onRadiusChange={setRadiusKm}
        />
      )}
      {activeFilters.length > 0 && (
        <ActiveFilters 
          filters={activeFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      )}
      
      {filteredBranches.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>
            {searchQuery || selectedCity 
              ? 'No branches found matching your filters.' 
              : 'No branches available.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredBranches}
          renderItem={renderBranchItem}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    paddingHorizontal: 8,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#DB0011',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});

export default BranchListScreen;

