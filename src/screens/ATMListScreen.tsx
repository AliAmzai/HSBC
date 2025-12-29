/**
 * ATMListScreen
 * Screen displaying a list of all ATMs with search functionality
 */

import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, FlatList, ActivityIndicator } from 'react-native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, MainTabParamList } from '../types';
import { ATM } from '../types';
import { fetchATMs } from '../services/api';
import ATMCard from '../components/ATMCard';
import { Text, Button, IconButton, Searchbar } from 'react-native-paper';

type ATMListScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'ATMList'>,
  StackNavigationProp<RootStackParamList>
>;

interface ATMListScreenProps {
  navigation: ATMListScreenNavigationProp;
  route: RouteProp<MainTabParamList, 'ATMList'>;
}

const ATMListScreen: React.FC<ATMListScreenProps> = ({ navigation }) => {
  const [atms, setAtms] = useState<ATM[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSearch, setShowSearch] = useState<boolean>(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchATMs();
      setAtms(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ATMs');
      console.error('Error loading ATMs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter ATMs based on search query
  const filteredATMs = useMemo(() => {
    let filtered = atms;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((atm) => {
        const name = (atm.name || '').toLowerCase();
        const address = (atm.address || '').toLowerCase();
        return name.includes(query) || address.includes(query);
      });
    }

    return filtered;
  }, [atms, searchQuery]);

  const renderATMItem = ({ item }: { item: ATM }) => (
    <ATMCard atm={item} />
  );

  useEffect(() => {
    navigation.setOptions({
      title: 'HSBC ATMs',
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

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#DB0011" />
          <Text style={styles.loadingText}>Loading ATMs...</Text>
        </View>
      </View>
    );
  }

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

  return (
    <View style={styles.container}>
      {showSearch && (
        <View style={styles.searchContainer}>
          <Searchbar 
            placeholder="Search ATMs by name or address..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchBar}
          />
        </View>
      )}
      
      {filteredATMs.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>
            {searchQuery 
              ? 'No ATMs found matching your search.' 
              : 'No ATMs available.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredATMs}
          renderItem={renderATMItem}
          keyExtractor={(item, index) => item.id?.toString() || `atm-${index}`}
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
  searchContainer: {
    backgroundColor: '#ffffff',
    paddingBottom: 8,
    elevation: 3,
  },
  searchBar: {
    marginHorizontal: 16,
    marginTop: 8,
    elevation: 0,
    backgroundColor: '#f0f0f0',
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

export default ATMListScreen;

