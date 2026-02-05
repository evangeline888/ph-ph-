export enum BrewMethod {
  POUROVER = 'Pour Over (V60/Kalita)',
  ESPRESSO = 'Espresso',
  AEROPRESS = 'AeroPress',
  FRENCH_PRESS = 'French Press',
  COLD_BREW = 'Cold Brew',
  MOKA_POT = 'Moka Pot',
  PHIN = 'Phin (Vietnam)',
  OTHER = 'Other'
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string; // Base64 string
  lastLogin: string;
}

export interface Bean {
  id: string;
  roaster: string;
  name: string;
  origin: string;
  process: string;
  variety?: string;       // New: Botanical variety (e.g., Bourbon, Geisha)
  altitude?: string;      // New: Altitude in masl (string to allow ranges like "1800-2000")
  totalWeight: number;    // in grams
  remainingWeight: number;// in grams
  roastDate: string;      // ISO date string
  degasDays: number;      // Minimum resting days
  peakStartDay?: number;  // New: Peak flavor start day
  peakEndDay?: number;    // New: Peak flavor end day
  flavorNotes?: string;   // New: Specific taste notes
  rating?: number;        // New: 0-5 stars
  notes: string;
  isActive: boolean;
  isDeleted?: boolean;    // New: Soft delete flag
}

export interface BrewLog {
  id: string;
  beanId: string;
  date: string; // ISO date string
  method: string; // Changed to string to support custom methods
  grinder: string; 
  dose: number; // in grams (input)
  yield: number; // in grams/ml (output)
  timeSeconds: number; // brew time
  temperature: number; // Celsius
  grindSetting: string;
  rating: number; // 1-5
  tastingNotes: string;
  aiAdvice?: string; // Stored AI feedback
  isDeleted?: boolean; // New: Soft delete flag for logs
}

export type ViewState = 'LOGIN' | 'DASHBOARD' | 'BEANS' | 'BREW' | 'HISTORY' | 'SETTINGS';