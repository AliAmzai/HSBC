/**
 * NavigationHeader Component
 * Custom header bar with toolbar functionality integrated into navigation header
 */

import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Button, IconButton } from 'react-native-paper';
import { ToolbarMode } from './Toolbar';

interface NavigationHeaderProps {
  mode: ToolbarMode;
  onModeChange: (mode: ToolbarMode) => void;
  showSearch: boolean;
  onToggleSearch: () => void;
  branchCount: number;
  atmCount: number;
}

const NavigationHeader: React.FC<NavigationHeaderProps> = ({
  mode,
  onModeChange,
  showSearch,
  onToggleSearch,
  branchCount,
  atmCount,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>HSBC Branches</Text>
      </View>
      
      <View style={styles.toolbarContainer}>
        <View style={styles.buttonGroup}>
          <Button
            mode={mode === 'map' ? 'contained' : 'text'}
            onPress={() => onModeChange('map')}
            style={styles.button}
            labelStyle={[styles.buttonLabel, mode === 'map' && styles.buttonLabelActive]}
            icon="map"
            textColor="#fff"
          >
            Map
          </Button>
          
          <Button
            mode={mode === 'list' ? 'contained' : 'text'}
            onPress={() => onModeChange('list')}
            style={styles.button}
            labelStyle={[styles.buttonLabel, mode === 'list' && styles.buttonLabelActive]}
            icon="format-list-bulleted"
            textColor="#fff"
          >
            Branches
          </Button>
          
          <IconButton
            icon={showSearch ? 'close' : 'magnify'}
            iconColor="#fff"
            size={24}
            onPress={onToggleSearch}
            style={styles.iconButton}
          />
        </View>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <IconButton icon="bank" iconColor="#fff" size={18} style={styles.statIcon} />
            <Text style={styles.statText}>{branchCount}</Text>
          </View>
          <View style={styles.statItem}>
            <IconButton icon="cash-multiple" iconColor="#fff" size={18} style={styles.statIcon} />
            <Text style={styles.statText}>{atmCount}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#DB0011',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  titleContainer: {
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  toolbarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  button: {
    marginRight: 4,
  },
  buttonLabel: {
    fontSize: 12,
    color: '#fff',
  },
  buttonLabelActive: {
    fontWeight: 'bold',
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
    marginLeft: 4,
  },
  statIcon: {
    margin: 0,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    marginLeft: -4,
  },
});

export default NavigationHeader;

