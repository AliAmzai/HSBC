/**
 * Toolbar Component
 * Provides quick access buttons for Map, Search, Branches, and ATMs views
 */

import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Button, IconButton } from 'react-native-paper';

export type ToolbarMode = 'map' | 'list' | 'search';

interface ToolbarProps {
  mode: ToolbarMode;
  onModeChange: (mode: ToolbarMode) => void;
  showSearch: boolean;
  onToggleSearch: () => void;
  branchCount: number;
  atmCount: number;
}

const Toolbar: React.FC<ToolbarProps> = ({
  mode,
  onModeChange,
  showSearch,
  onToggleSearch,
  branchCount,
  atmCount,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.buttonGroup}>
        <Button
          mode={mode === 'map' ? 'contained' : 'outlined'}
          onPress={() => onModeChange('map')}
          style={styles.button}
          labelStyle={styles.buttonLabel}
          icon="map"
        >
          Map
        </Button>
        
        <Button
          mode={mode === 'list' ? 'contained' : 'outlined'}
          onPress={() => onModeChange('list')}
          style={styles.button}
          labelStyle={styles.buttonLabel}
          icon="format-list-bulleted"
        >
          Branches ({branchCount})
        </Button>
        
        <IconButton
          icon={showSearch ? 'close' : 'magnify'}
          iconColor={showSearch ? '#DB0011' : '#666'}
          size={24}
          onPress={onToggleSearch}
          style={styles.iconButton}
        />
      </View>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <IconButton icon="bank" iconColor="#DB0011" size={20} style={styles.statIcon} />
          <Text style={styles.statText}>{branchCount}</Text>
        </View>
        <View style={styles.statItem}>
          <IconButton icon="cash-multiple" iconColor="#0066CC" size={20} style={styles.statIcon} />
          <Text style={styles.statText}>{atmCount}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  button: {
    marginRight: 8,
    flex: 1,
  },
  buttonLabel: {
    fontSize: 12,
  },
  iconButton: {
    margin: 0,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  statIcon: {
    margin: 0,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginLeft: -4,
  },
});

export default Toolbar;

