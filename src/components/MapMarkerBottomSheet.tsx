/**
 * MapMarkerBottomSheet Component
 * Bottom sheet displaying details of a selected branch or ATM marker
 */

import React from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, TouchableWithoutFeedback, ScrollView, Linking, Platform, Alert } from 'react-native';
import { Text, Divider, IconButton } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Branch, ATM } from '../types';
import { formatAddress } from '../utils/helpers';
import { getCoordinates } from '../services/api';

interface MapMarkerBottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  branch?: Branch;
  atm?: ATM;
  onBranchPress?: (branch: Branch) => void;
}

const MapMarkerBottomSheet: React.FC<MapMarkerBottomSheetProps> = ({
  visible,
  onDismiss,
  branch,
  atm,
  onBranchPress,
}) => {
  const insets = useSafeAreaInsets();
  
  if (!branch && !atm) return null;

  const item = branch || atm;
  const isBranch = !!branch;
  const address = formatAddress(item as Branch) || (atm?.address || 'Address not available');
  const coords = getCoordinates(item as Branch | ATM);

  const handleGetDirections = () => {
    if (!coords) {
      Alert.alert('Location Not Available', 'Directions cannot be provided for this location.');
      return;
    }

    const { latitude, longitude } = coords;
    const label = encodeURIComponent(item?.name || (isBranch ? 'HSBC Branch' : 'ATM'));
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

  const handlePress = () => {
    if (branch && onBranchPress) {
      onBranchPress(branch);
      onDismiss();
    }
  };

  const handlePhoneCall = () => {
    if (!branch || !branch.phone) {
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
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onDismiss}
    >
      <TouchableWithoutFeedback onPress={onDismiss}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.bottomSheet, { paddingBottom: Math.max(insets.bottom, 8) }]}>
              <View style={styles.handle} />
              
              <View style={styles.header}>
                <View style={styles.headerContent}>
                  <View style={styles.headerLeft}>
                    <View style={[styles.iconContainer, { backgroundColor: isBranch ? '#DB0011' : '#0066CC' }]}>
                      <Text style={styles.iconText}>{isBranch ? '🏦' : '🏧'}</Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>{item?.name || (isBranch ? 'Branch' : 'ATM')}</Text>
                      <Text style={styles.subtitle}>{isBranch ? 'HSBC Branch' : 'ATM'}</Text>
                    </View>
                  </View>
                  <IconButton
                    icon="close"
                    size={24}
                    onPress={onDismiss}
                    style={styles.closeButton}
                  />
                </View>
              </View>

              <Divider style={styles.divider} />

              <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Address</Text>
                  <Text style={styles.sectionValue}>{address}</Text>
                </View>

                {isBranch && branch && (
                  <>
                    {branch.phone && (
                      <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Phone</Text>
                        <TouchableOpacity onPress={handlePhoneCall} activeOpacity={0.7}>
                          <Text style={[styles.sectionValue, styles.phoneNumber]}>{branch.phone}</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </>
                )}

                {coords && (
                  <TouchableOpacity
                    style={styles.directionsButton}
                    onPress={handleGetDirections}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.buttonText}>Get Directions</Text>
                  </TouchableOpacity>
                )}

                {isBranch && onBranchPress && (
                  <TouchableOpacity
                    style={styles.button}
                    onPress={handlePress}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.buttonText}>View Full Details</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
    maxHeight: '70%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#ccc',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 24,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  closeButton: {
    margin: 0,
  },
  divider: {
    marginTop: 16,
    marginBottom: 8,
  },
  content: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  sectionValue: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  phoneNumber: {
    color: '#DB0011',
    textDecorationLine: 'underline',
  },
  directionsButton: {
    backgroundColor: '#0066CC',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#DB0011',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MapMarkerBottomSheet;

