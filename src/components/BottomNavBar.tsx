/**
 * BottomNavBar Component
 * Bottom navigation bar using React Native Paper BottomNavigation
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomNavigation } from 'react-native-paper';
import { ToolbarMode } from './Toolbar';

interface BottomNavBarProps {
  mode: ToolbarMode;
  onModeChange: (mode: ToolbarMode) => void;
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ mode, onModeChange }) => {
  const [index, setIndex] = React.useState(mode === 'list' ? 0 : 1);

  const [routes] = React.useState([
    { key: 'list', title: 'Branches', focusedIcon: 'format-list-bulleted', unfocusedIcon: 'format-list-bulleted' },
    { key: 'map', title: 'Map', focusedIcon: 'map', unfocusedIcon: 'map' },
  ]);

  const renderScene = BottomNavigation.SceneMap({
    list: () => null,
    map: () => null,
  });

  React.useEffect(() => {
    const newIndex = mode === 'list' ? 0 : 1;
    if (newIndex !== index) {
      setIndex(newIndex);
    }
  }, [mode]);

  const handleIndexChange = (newIndex: number) => {
    setIndex(newIndex);
    const newMode = routes[newIndex].key as ToolbarMode;
    onModeChange(newMode);
  };

  return (
    <View style={styles.container}>
      <BottomNavigation
        navigationState={{ index, routes }}
        onIndexChange={handleIndexChange}
        renderScene={renderScene}
        barStyle={styles.bar}
        activeColor="#DB0011"
        inactiveColor="#666"
        labeled={true}
        shifting={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 65,
  },
  bar: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingVertical: 8,
    elevation: 4,
  },
});

export default BottomNavBar;
