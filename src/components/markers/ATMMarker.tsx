/**
 * ATMMarker Component
 * Custom marker icon for ATMs - shows a card icon
 */

import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

interface ATMMarkerProps {
  size?: number;
}

const ATMMarker: React.FC<ATMMarkerProps> = ({ size = 40 }) => {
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
        {/* Pin shape - blue pin */}
        <Path
          d="M20 0C12.27 0 6 6.27 6 14c0 9 14 26 14 26s14-17 14-26C34 6.27 27.73 0 20 0z"
          fill="#0066CC"
        />
        {/* ATM card icon inside */}
        <Rect
          x="12"
          y="12"
          width="16"
          height="10"
          rx="1.5"
          fill="#fff"
        />
        <Rect
          x="14"
          y="15"
          width="12"
          height="2"
          fill="#0066CC"
        />
        <Rect
          x="14"
          y="18"
          width="8"
          height="2"
          fill="#0066CC"
        />
      </Svg>
    </View>
  );
};

export default ATMMarker;

