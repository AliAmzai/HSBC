/**
 * BranchMarker Component
 * Custom marker icon for bank branches - shows a building icon
 */

import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface BranchMarkerProps {
  size?: number;
}

const BranchMarker: React.FC<BranchMarkerProps> = ({ size = 40 }) => {
  // Add more padding to prevent clipping - marker container needs extra space
  const padding = 8;
  const totalSize = size + (padding * 2);
  
  return (
    <View style={{ 
      width: totalSize, 
      height: totalSize,
      alignItems: 'center',
      justifyContent: 'center',
      padding: padding,
    }}>
      <Svg 
        width={size} 
        height={size} 
        viewBox="0 0 40 40"
      >
        {/* Pin shape - red pin */}
        <Path
          d="M20 0C12.27 0 6 6.27 6 14c0 9 14 26 14 26s14-17 14-26C34 6.27 27.73 0 20 0z"
          fill="#DB0011"
        />
        {/* Building icon inside */}
        <Path
          d="M16 14l-4 3v8h12v-8l-4-3z"
          fill="#fff"
        />
        <Path
          d="M14 18h3v3h-3zm6 0h3v3h-3zm-6 4h3v3h-3zm6 0h3v3h-3z"
          fill="#DB0011"
        />
      </Svg>
    </View>
  );
};

export default BranchMarker;
