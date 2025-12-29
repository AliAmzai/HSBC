/**
 * BranchDetailScreen
 * Displays detailed information about a selected branch including address,
 * working hours, and an interactive map with nearby ATMs
 */

import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, ActivityIndicator, Linking, Platform, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, ATM } from '../types';
import { fetchATMs } from '../services/api';
import { formatAddress, isBranchOpenNow } from '../utils/helpers';
import { getCoordinates } from '../services/api';
import MapViewComponent from '../components/MapView';
import { Text, Button, IconButton } from 'react-native-paper';

type BranchDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'BranchDetail'>;

interface BranchDetailScreenProps {
  navigation: BranchDetailScreenNavigationProp;
  route: RouteProp<RootStackParamList, 'BranchDetail'>;
}

const BranchDetailScreen: React.FC<BranchDetailScreenProps> = ({ route, navigation }) => {
  const { branch } = route.params;
  const [atms, setAtms] = useState<ATM[]>([]);
  const [loadingATMs, setLoadingATMs] = useState<boolean>(false);
  const [errorATMs, setErrorATMs] = useState<string | null>(null);

  const isOpen = isBranchOpenNow(branch);

  // Get availability text for header badge
  let availabilityText = '';
  if (branch.workingHours && typeof branch.workingHours === 'object') {
    const days = Object.keys(branch.workingHours);
    if (days.length > 0) {
      if (days.length === 5 && days.includes('Monday') && days.includes('Friday')) {
        availabilityText = 'Monday - Friday';
      } else {
        const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const sortedDays = days.sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b));
        if (sortedDays.length === 2) {
          availabilityText = `${sortedDays[0]} - ${sortedDays[1]}`;
        } else {
          availabilityText = sortedDays.join(', ');
        }
      }
    }
  }

  // Configure header with badge (only show when open)
  useEffect(() => {
    navigation.setOptions({
      title: branch.name,
      headerRight: () => (
        <View style={styles.headerBadgeContainer}>
          {isOpen === true && availabilityText && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>
                Available ({availabilityText})
              </Text>
            </View>
          )}
        </View>
      ),
    });
  }, [navigation, branch.name, isOpen, availabilityText]);

  // Fetch ATMs on component mount
  useEffect(() => {
    loadATMs();
  }, []);

  const loadATMs = async () => {
    try {
      setLoadingATMs(true);
      setErrorATMs(null);
      const data = await fetchATMs();
      setAtms(data);
    } catch (err) {
      setErrorATMs(err instanceof Error ? err.message : 'Failed to load ATMs');
      console.error('Error loading ATMs:', err);
      // Don't show error to user if ATMs fail - map will still show branch location
    } finally {
      setLoadingATMs(false);
    }
  };

  const address = formatAddress(branch);
  const coords = getCoordinates(branch);

  // Format working hours for display
  const formatHoursForDisplay = () => {
    if (!branch.workingHours || typeof branch.workingHours === 'string') {
      return [];
    }
    const hoursArray: Array<{ day: string; hours: string }> = [];
    Object.entries(branch.workingHours).forEach(([day, hours]) => {
      if (hours) {
        hoursArray.push({ day, hours: hours as string });
      }
    });
    return hoursArray;
  };

  const workingHoursList = formatHoursForDisplay();

  const handleGetDirections = () => {
    if (!coords) {
      Alert.alert('Location Not Available', 'Directions cannot be provided for this location.');
      return;
    }

    const { latitude, longitude } = coords;
    const label = encodeURIComponent(branch.name || 'HSBC Branch');
    const url = Platform.select({
      ios: `maps://app?daddr=${latitude},${longitude}&dirflg=d&label=${label}`,
      android: `google.navigation:q=${latitude},${longitude}`,
    }) || `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&destination_place_id=${label}`;

    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        // Fallback to web-based maps
        const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
        Linking.openURL(webUrl);
      }
    }).catch((err) => {
      console.error('Error opening maps:', err);
      Alert.alert('Error', 'Unable to open maps application.');
    });
  };

  const handlePhoneCall = () => {
    if (!branch.phone) {
      return;
    }
    // Clean phone number (remove spaces, dashes, etc.)
    const phoneNumber = branch.phone.replace(/[\s\-()]/g, '');
    const url = `tel:${phoneNumber}`;
    
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Unable to make phone calls on this device.');
      }
    }).catch((err) => {
      console.error('Error opening phone:', err);
      Alert.alert('Error', 'Unable to make phone call.');
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Closed Branch Info Box */}
        {isOpen === false && (
          <View style={styles.infoBox}>
            <View style={styles.infoIconContainer}>
              <IconButton icon="information" size={20} iconColor="#DB0011" style={styles.infoIcon} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Branch Services</Text>
              <Text style={styles.infoMessage}>
                This branch offers counter service during operating hours. Please check availability for specific banking services.
              </Text>
            </View>
          </View>
        )}

        {/* Address Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconCircle}>
              <IconButton icon="map-marker" size={20} iconColor="#DB0011" style={styles.iconButton} />
            </View>
            <View style={styles.sectionHeaderText}>
              <Text style={styles.sectionLabel}>Address</Text>
              <Text style={styles.sectionValue}>{address}</Text>
            </View>
          </View>
          {coords && (
            <Button
              mode="contained"
              onPress={handleGetDirections}
              style={styles.directionsButton}
              labelStyle={styles.directionsButtonLabel}
              icon="navigation"
              contentStyle={styles.directionsButtonContent}
            >
              Get Directions
            </Button>
          )}
        </View>

        {/* Hours Section */}
        {workingHoursList.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconCircle}>
                <IconButton icon="clock-outline" size={20} iconColor="#DB0011" style={styles.iconButton} />
              </View>
              <Text style={styles.sectionLabel}>Opening Hours</Text>
            </View>
            <View style={styles.hoursList}>
              {workingHoursList.map((item, index) => (
                <View key={index} style={styles.hourItem}>
                  <Text style={styles.hourDay}>{item.day}</Text>
                  <Text style={styles.hourTime}>{item.hours}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Phone Section */}
        {branch.phone && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconCircle}>
                <IconButton icon="phone" size={20} iconColor="#DB0011" style={styles.iconButton} />
              </View>
              <TouchableOpacity 
                style={styles.sectionHeaderText}
                onPress={handlePhoneCall}
                activeOpacity={0.7}
              >
                <Text style={styles.sectionLabel}>Phone</Text>
                <Text style={[styles.sectionValue, styles.phoneNumber]}>{branch.phone}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Map */}
        {getCoordinates(branch) && (
          <View style={styles.mapSection}>
            <Text style={styles.mapSectionTitle}>Location</Text>
            <View style={styles.mapContainer}>
              {loadingATMs && (
                <View style={styles.mapLoadingContainer}>
                  <ActivityIndicator size="small" color="#DB0011" />
                </View>
              )}
              <MapViewComponent branch={branch} atms={atms} />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  headerBadgeContainer: {
    paddingRight: 16,
  },
  headerBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  infoBox: {
    backgroundColor: '#FFF5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#FFE5E5',
  },
  infoIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#DB0011',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoIcon: {
    margin: 0,
    width: 28,
    height: 28,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 6,
  },
  infoMessage: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#DB0011',
  },
  iconButton: {
    margin: 0,
    width: 44,
    height: 44,
  },
  sectionHeaderText: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  sectionValue: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  phoneNumber: {
    color: '#DB0011',
    textDecorationLine: 'underline',
  },
  directionsButton: {
    backgroundColor: '#DB0011',
    borderRadius: 8,
    marginTop: 8,
  },
  directionsButtonLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  directionsButtonContent: {
    paddingVertical: 6,
  },
  hoursList: {
    marginTop: 8,
  },
  hourItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  hourDay: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  hourTime: {
    fontSize: 15,
    color: '#666',
  },
  mapSection: {
    marginTop: 8,
  },
  mapSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  mapContainer: {
    height: 280,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mapLoadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    zIndex: 1,
  },
});

export default BranchDetailScreen;




