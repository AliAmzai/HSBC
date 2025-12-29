/**
 * BranchCard Component
 * Displays a branch item in a card format for the branch list screen
 */

import React from 'react';
import { StyleSheet, TouchableOpacity, View, Linking, Platform, Alert } from 'react-native';
import { Card, Text, Button, IconButton } from 'react-native-paper';
import { Branch } from '../types';
import { useBranchCard } from '../hooks/useBranchCard';

interface BranchCardProps {
  branch: Branch;
  onPress: () => void;
  userLocation?: { latitude: number; longitude: number } | null;
}

const BranchCard: React.FC<BranchCardProps> = ({ branch, onPress, userLocation }) => {
  const { address, branchName, branchCoords, isOpen, distanceText, availabilityText } = useBranchCard({
    branch,
    userLocation,
  });
  
  const handleDirections = (e: any) => {
    e.stopPropagation();
    if (!branchCoords) {
      Alert.alert('Location Not Available', 'Directions cannot be provided for this location.');
      return;
    }
    
    const { latitude, longitude } = branchCoords;
    const label = encodeURIComponent(branchName);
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
  
  // Format address to show on separate lines (street first, then city/postcode)
  const formatAddressLines = (addr: string) => {
    // Split by comma and format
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

  const addressLines = formatAddressLines(address);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card} mode="elevated" elevation={1}>
        <Card.Content style={styles.content}>
          {/* Header with title and distance */}
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={styles.title} numberOfLines={2}>{branchName}</Text>
            </View>
            {distanceText && (
              <View style={styles.distanceContainer}>
                <Text style={styles.distanceValue}>{distanceText}</Text>
                <Text style={styles.distanceLabel}>away</Text>
              </View>
            )}
          </View>
          
          {/* Status badge */}
          {isOpen !== null && (
            <View style={styles.statusContainer}>
              <View style={[styles.statusBadge, isOpen ? styles.availableBadge : styles.closedBadge]}>
                <Text style={styles.statusText}>{isOpen ? 'Available' : 'Closed'}</Text>
              </View>
            </View>
          )}
          
          {/* Address with pin icon */}
          <View style={styles.addressContainer}>
            <IconButton icon="map-marker" size={16} iconColor="#666" style={styles.pinIcon} />
            <View style={styles.addressTextContainer}>
              <Text style={styles.addressStreet}>{addressLines.street}</Text>
              {addressLines.city && (
                <Text style={styles.addressCity}>{addressLines.city}</Text>
              )}
            </View>
          </View>
          
          {/* Action buttons */}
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
            <Button
              mode="outlined"
              onPress={(e: any) => {
                e.stopPropagation();
                onPress();
              }}
              style={styles.actionButton}
              contentStyle={styles.actionButtonContent}
              labelStyle={styles.actionButtonLabel}
              icon="chevron-right"
            >
              Details
            </Button>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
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
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 10,
  },
  availableBadge: {
    backgroundColor: '#4CAF50',
  },
  closedBadge: {
    backgroundColor: '#F44336',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  availabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clockIcon: {
    margin: 0,
    width: 16,
    height: 16,
    marginRight: 4,
  },
  availabilityText: {
    fontSize: 14,
    color: '#333',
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
    justifyContent: 'space-between',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
  },
  actionButtonContent: {
    paddingVertical: 8,
  },
  actionButtonLabel: {
    fontSize: 14,
    color: '#333',
  },
});

export default BranchCard;

