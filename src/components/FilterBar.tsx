/**
 * FilterBar Component
 * Filter component for filtering branches by city using a dropdown
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Menu, Button } from 'react-native-paper';
import { Branch } from '../types';

interface FilterBarProps {
  branches: Branch[];
  selectedCity: string | null;
  onCityChange: (city: string | null) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ branches, selectedCity, onCityChange }) => {
  const [menuVisible, setMenuVisible] = useState(false);

  // Extract unique cities from branches
  const cities = React.useMemo(() => {
    const citySet = new Set<string>();
    branches.forEach((branch) => {
      if (branch.city && branch.city.trim()) {
        citySet.add(branch.city.trim());
      }
    });
    return Array.from(citySet).sort();
  }, [branches]);

  if (cities.length === 0) {
    return null;
  }

  const handleCitySelect = (city: string | null) => {
    onCityChange(city);
    setMenuVisible(false);
  };

  return (
    <View style={styles.container}>
      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchor={
          <Button
            mode="outlined"
            onPress={() => setMenuVisible(true)}
            style={styles.button}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            {selectedCity ? `City: ${selectedCity}` : 'All Cities'}
          </Button>
        }
      >
        <Menu.Item
          onPress={() => handleCitySelect(null)}
          title="All Cities"
          titleStyle={selectedCity === null ? styles.selectedItem : undefined}
        />
        {cities.map((city) => (
          <Menu.Item
            key={city}
            onPress={() => handleCitySelect(city)}
            title={city}
            titleStyle={selectedCity === city ? styles.selectedItem : undefined}
          />
        ))}
      </Menu>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  button: {
    alignSelf: 'flex-start',
    borderColor: '#DB0011',
  },
  buttonContent: {
    flexDirection: 'row-reverse',
  },
  buttonLabel: {
    color: '#DB0011',
  },
  selectedItem: {
    color: '#DB0011',
    fontWeight: '600',
  },
});

export default FilterBar;

