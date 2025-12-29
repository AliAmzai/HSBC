/**
 * MainTabNavigator
 * Bottom tab navigator for switching between branches, ATMs, and map views
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList } from '../types';
import BranchListScreen from '../screens/BranchListScreen';
import ATMListScreen from '../screens/ATMListScreen';
import BranchMapScreen from '../screens/BranchMapScreen';
import BuildingIcon from '../components/icons/BuildingIcon';
import ATMIcon from '../components/icons/ATMIcon';
import MapIcon from '../components/icons/MapIcon';

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#DB0011',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        tabBarActiveTintColor: '#DB0011',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          elevation: 8,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 8,
          height: 70 + (insets.bottom > 0 ? insets.bottom : 8),
        },
      }}
    >
      <Tab.Screen
        name="BranchList"
        component={BranchListScreen}
        options={{
          title: 'HSBC Branches',
          tabBarLabel: 'Branches',
          tabBarIcon: ({ color, size }) => (
            <BuildingIcon color={color} size={size || 24} />
          ),
        }}
      />
      <Tab.Screen
        name="ATMList"
        component={ATMListScreen}
        options={{
          title: 'HSBC ATMs',
          tabBarLabel: 'ATMs',
          tabBarIcon: ({ color, size }) => (
            <ATMIcon color={color} size={size || 24} />
          ),
        }}
      />
      <Tab.Screen
        name="BranchMap"
        component={BranchMapScreen}
        options={{
          title: 'HSBC Map',
          tabBarLabel: 'Map',
          tabBarIcon: ({ color, size }) => (
            <MapIcon color={color} size={size || 24} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;

