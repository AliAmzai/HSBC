# HSBC Branch Finder

A React Native mobile application that helps HSBC customers find and view information about local bank branches. The app displays a searchable list of branches, detailed branch information, and interactive maps showing branch locations with nearby ATMs.

## Features

- **Branch List**: Browse all HSBC branches with real-time search/filter functionality
- **Branch Details**: View comprehensive information including address, working hours, and contact details
- **Interactive Maps**: See branch locations on a map with distinct markers for branches and nearby ATMs
- **TypeScript**: Full type safety throughout the application
- **Modern UI**: Clean, responsive design using React Native Paper components

## Technology Stack

- **React Native** with TypeScript
- **Expo** for development and build tooling
- **React Navigation** for screen navigation
- **React Native Paper** for UI components
- **React Native Maps** for map integration

## Prerequisites

Before running this application, ensure you have the following installed:

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (will be installed automatically via npx)
- For iOS development: Xcode and CocoaPods
- For Android development: Android Studio

## Installation

1. Install dependencies:
```bash
npm install
```

2. For iOS (if testing on iOS):
```bash
cd ios && pod install && cd ..
```

## Running the Application

### Start the development server:
```bash
npm start
```

### Run on iOS simulator:
```bash
npm run ios
```

### Run on Android emulator:
```bash
npm run android
```

### Run on web (for testing):
```bash
npm run web
```

## Project Structure

```
HSBC/
├── src/
│   ├── screens/              # Screen components
│   │   ├── BranchListScreen.tsx
│   │   └── BranchDetailScreen.tsx
│   ├── components/           # Reusable components
│   │   ├── BranchCard.tsx
│   │   ├── SearchBar.tsx
│   │   └── MapView.tsx
│   ├── services/             # API services
│   │   └── api.ts
│   ├── types/                # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/                # Helper functions
│   │   └── helpers.ts
│   └── navigation/           # Navigation configuration
│       └── AppNavigator.tsx
├── App.tsx                   # Root component
├── package.json
└── README.md
```

## API Endpoints

The application consumes the following endpoints:

- **Branches**: `GET https://europe-west1-proto-rn-frbs-4242.cloudfunctions.net/dev_task/branches`
- **ATMs**: `GET https://europe-west1-proto-rn-frbs-4242.cloudfunctions.net/dev_task/atms`

## Map Configuration

- **iOS**: Uses Apple Maps (default provider)
- **Android**: Uses Google Maps (requires Google Maps API key for production)

For production deployment, you'll need to configure a Google Maps API key in `app.json` for Android builds.

## Development Notes

- The app handles various API response formats gracefully
- Map markers use different colors: red for branches, blue for ATMs
- Search functionality is case-insensitive and filters in real-time
- Error handling is implemented for network requests with user-friendly error messages

## License

This project is for demonstration purposes.
