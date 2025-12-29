/**
 * MapFilterBottomSheet Component
 * Bottom sheet for filtering map markers (Show Both / Only Branches / Only ATMs)
 */

import React from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { Text, Divider } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type MapFilterType = 'both' | 'branches' | 'atms';

interface MapFilterBottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  selectedFilter: MapFilterType;
  onFilterChange: (filter: MapFilterType) => void;
}

const MapFilterBottomSheet: React.FC<MapFilterBottomSheetProps> = ({
  visible,
  onDismiss,
  selectedFilter,
  onFilterChange,
}) => {
  const insets = useSafeAreaInsets();

  const filters = [
    { key: 'both' as MapFilterType, label: 'Show Both', description: 'Branches and ATMs' },
    { key: 'branches' as MapFilterType, label: 'Only Branches', description: 'HSBC branches only' },
    { key: 'atms' as MapFilterType, label: 'Only ATMs', description: 'ATMs only' },
  ];

  const handleFilterSelect = (filter: MapFilterType) => {
    onFilterChange(filter);
    onDismiss();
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
            <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 16 }]}>
              <View style={styles.handle} />
              <Text style={styles.title}>Filter Map</Text>
              <Divider style={styles.divider} />
              
              {filters.map((filter) => (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.filterOption,
                    selectedFilter === filter.key && styles.filterOptionSelected,
                  ]}
                  onPress={() => handleFilterSelect(filter.key)}
                >
                  <View style={styles.filterContent}>
                    <Text
                      style={[
                        styles.filterLabel,
                        selectedFilter === filter.key && styles.filterLabelSelected,
                      ]}
                    >
                      {filter.label}
                    </Text>
                    <Text style={styles.filterDescription}>{filter.description}</Text>
                  </View>
                  {selectedFilter === filter.key && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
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
    paddingHorizontal: 20,
    maxHeight: '50%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#ccc',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  divider: {
    marginBottom: 8,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    marginVertical: 4,
  },
  filterOptionSelected: {
    backgroundColor: '#f0f0f0',
  },
  filterContent: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  filterLabelSelected: {
    color: '#DB0011',
  },
  filterDescription: {
    fontSize: 14,
    color: '#666',
  },
  checkmark: {
    fontSize: 20,
    color: '#DB0011',
    fontWeight: 'bold',
    marginLeft: 16,
  },
});

export default MapFilterBottomSheet;

