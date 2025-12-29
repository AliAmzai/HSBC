/**
 * ATMCard Component
 * Displays an ATM item in a card format for the ATM list screen
 */

import React from 'react';
import { StyleSheet, View, Linking, Platform, Alert } from 'react-native';
import { Card, Text, Button, IconButton } from 'react-native-paper';
import { ATM } from '../types';
import { getCoordinates } from '../services/api';
import { calculateDistance, formatDistance } from '../utils/helpers';

interface ATMCardProps {
  atm: ATM;
  userLocation?: { latitude: number; longitude: number } | null;
}

const ATMCard: React.FC<ATMCardProps> = ({ atm, userLocation }) => {
  const atmName = atm.name || 'ATM';
  const atmAddress = atm.address || 'Address not available';
  const atmCoords = getCoordinates(atm);
  
  // Calculate distance if user location is available
  let distanceText: string | null = null;
  if (userLocation && atmCoords) {
    const distance = calculateDistance(
      userLocation,
      { latitude: atmCoords.latitude, longitude: atmCoords.longitude }
    );
    distanceText = formatDistance(distance);
  }

  // Format address to show on separate lines (street first, then city/postcode)
  const formatAddressLines = (addr: string) => {
    const parts = addr.split(',').map(p => p.trim());
    if (parts.length >= 2) {
      return {
        street: parts[0],
        city: parts.slice(1).join(', '),
      };
    }
    return {
      street: addr,
      city: '',
    };
  };

  const addressLines = formatAddressLines(atmAddress);
  
  const handleDirections = () => {
    if (!atmCoords) {
      Alert.alert('Location Not Available', 'Directions cannot be provided for this location.');
      return;
    }
    
    const { latitude, longitude } = atmCoords;
    const label = encodeURIComponent(atmName);
    const url = Platform.select({
      ios: `maps://app?daddr=${latitude},${longitude}&dirflg=d&label=${label}`,
      android: `google.navigation:q=${latitude},${longitude}`,
    }) || `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&destination_place_id=${label}`;

    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
        Linking.openURL(webUrl);
      }
    }).catch((err) => {
      console.error('Error opening maps:', err);
      Alert.alert('Error', 'Unable to open maps application.');
    });
  };

  return (
    <Card style={styles.card} mode="elevated" elevation={1}>
      <Card.Content style={styles.content}>
        {/* Header with title and distance */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={2}>{atmName}</Text>
          </View>
          {distanceText && (
            <View style={styles.distanceContainer}>
              <Text style={styles.distanceValue}>{distanceText}</Text>
              <Text style={styles.distanceLabel}>away</Text>
            </View>
          )}
        </View>
        
        {/* Address with pin icon */}
        <View style={styles.addressContainer}>
          <IconButton icon="map-marker" size={16} iconColor="#0066CC" style={styles.pinIcon} />
          <View style={styles.addressTextContainer}>
            <Text style={styles.addressStreet}>{addressLines.street}</Text>
            {addressLines.city && (
              <Text style={styles.addressCity}>{addressLines.city}</Text>
            )}
          </View>
        </View>
        
        {/* Action button */}
        <View style={styles.actionsContainer}>
          <Button
            mode="outlined"
            onPress={handleDirections}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
            labelStyle={styles.actionButtonLabel}
            icon="map"
          >
            Directions
          </Button>
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  titleContainer: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    lineHeight: 24,
  },
  distanceContainer: {
    alignItems: 'flex-end',
  },
  distanceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  distanceLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  pinIcon: {
    margin: 0,
    width: 20,
    height: 20,
    marginRight: 4,
    marginTop: 2,
  },
  addressTextContainer: {
    flex: 1,
  },
  addressStreet: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 2,
  },
  addressCity: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    borderColor: '#e0e0e0',
    borderRadius: 8,
    minWidth: 120,
  },
  actionButtonContent: {
    paddingVertical: 8,
  },
  actionButtonLabel: {
    fontSize: 14,
    color: '#333',
  },
});

export default ATMCard;
