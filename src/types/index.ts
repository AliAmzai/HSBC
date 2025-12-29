/**
 * Type definitions for HSBC Branch Finder App
 * These types define the structure of data received from the API endpoints
 */

// Geographic coordinates
export interface Coordinates {
  lat: number;
  lon: number;
}

// Working hours for a branch (typically stored as day ranges or individual days)
export interface WorkingHours {
  [key: string]: string; // e.g., "Monday": "9:00 AM - 5:00 PM" or "Monday-Friday": "9:00 AM - 5:00 PM"
}

// Bank branch interface
export interface Branch {
  id?: string | number;
  name: string;
  address: string;
  city?: string;
  postcode?: string;
  country?: string;
  coordinates?: Coordinates;
  lat?: number; // Alternative format if coordinates are separate fields
  lon?: number; // Alternative format if coordinates are separate fields
  workingHours?: WorkingHours | string; // Can be object or formatted string
  phone?: string;
  email?: string;
  [key: string]: any; // Allow for additional fields from API
}

// ATM interface
export interface ATM {
  id?: string | number;
  name?: string;
  address?: string;
  coordinates?: Coordinates;
  lat?: number;
  lon?: number;
  [key: string]: any; // Allow for additional fields from API
}

// API response types
export interface BranchesResponse {
  branches?: Branch[];
  data?: Branch[]; // Some APIs return data in a 'data' field
}

export interface ATMsResponse {
  atms?: ATM[];
  data?: ATM[]; // Some APIs return data in a 'data' field
}

// Navigation types
export type RootStackParamList = {
  MainTabs: undefined;
  BranchDetail: { branch: Branch };
};

export type MainTabParamList = {
  BranchList: undefined;
  ATMList: undefined;
  BranchMap: undefined;
};

