/**
 * SearchBar Component
 * Search input component with integrated city filter
 */

import React, { useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Searchbar, Chip, IconButton } from 'react-native-paper';
import { Branch } from '../types';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  branches: Branch[];
  selectedCity: string | null;
  onCityChange: (city: string | null) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  branches,
  selectedCity,
  onCityChange,
  placeholder = 'Search branches by name...',
}) => {
  const [showFilters, setShowFilters] = useState(false);

  // Extract unique cities from branches
  const cities = React.useMemo(() => {
    const citySet = new Set<string>();
    branches.forEach((branch) => {
      if (branch.city && branch.city.trim()) {
        citySet.add(branch.city.trim());
      }
    });
    return Array.from(citySet).sort().slice(0, 10); // Limit to top 10 for better UX
  }, [branches]);

  const hasFilters = selectedCity !== null;

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <Searchbar
          placeholder={placeholder}
          onChangeText={onChangeText}
          value={value}
          style={styles.searchBar}
          inputStyle={styles.input}
        />
        <IconButton
          icon={showFilters ? 'chevron-up' : 'chevron-down'}
          iconColor={hasFilters ? '#DB0011' : '#666'}
          size={24}
          onPress={() => setShowFilters(!showFilters)}
          style={styles.filterToggle}
        />
      </View>

      {showFilters && cities.length > 0 && (
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <Chip
              selected={selectedCity === null}
              onPress={() => onCityChange(null)}
              style={[styles.chip, selectedCity === null && styles.chipSelected]}
              textStyle={selectedCity === null ? styles.chipTextSelected : styles.chipText}
              icon={selectedCity === null ? 'check-circle' : undefined}
            >
              All Cities
            </Chip>
            {cities.map((city) => (
              <Chip
                key={city}
                selected={selectedCity === city}
                onPress={() => onCityChange(selectedCity === city ? null : city)}
                style={[styles.chip, selectedCity === city && styles.chipSelected]}
                textStyle={selectedCity === city ? styles.chipTextSelected : styles.chipText}
                icon={selectedCity === city ? 'check-circle' : undefined}
              >
                {city}
              </Chip>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  searchBar: {
    flex: 1,
    marginHorizontal: 8,
    elevation: 2,
    backgroundColor: '#ffffff',
  },
  input: {
    fontSize: 16,
  },
  filterToggle: {
    margin: 0,
  },
  filterContainer: {
    marginTop: 8,
    paddingVertical: 4,
  },
  filterScroll: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  chip: {
    marginRight: 8,
    marginVertical: 4,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  chipSelected: {
    backgroundColor: '#DB0011',
    borderColor: '#DB0011',
  },
  chipText: {
    color: '#333',
    fontSize: 13,
  },
  chipTextSelected: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default SearchBar;

