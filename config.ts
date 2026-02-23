import { initializeApp, type FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  RecaptchaVerifier, 
  signInWithPhoneNumber,
  connectAuthEmulator,
  type Auth
} from 'firebase/auth';
import { 
  getFirestore, 
  enableMultiTabIndexedDbPersistence,
  connectFirestoreEmulator,
  type Firestore
} from 'firebase/firestore';
import { 
  getStorage, 
  connectStorageEmulator,
  type FirebaseStorage 
} from 'firebase/storage';
import { 
  getMessaging, 
  getToken, 
  onMessage,
  type Messaging 
} from 'firebase/messaging';
import { 
  getFunctions, 
  connectFunctionsEmulator,
  type Functions 
} from 'firebase/functions';
import { 
  getRemoteConfig, 
  fetchAndActivate,
  type RemoteConfig,
  type RemoteConfigValue
} from 'firebase/remote-config';
import { 
  getAnalytics, 
  logEvent,
  type Analytics 
} from 'firebase/analytics';

// ==================== CONFIGURATION VALIDATION ====================

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

function validateConfig(): FirebaseConfig {
  const requiredKeys = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID',
  ];

  const missingKeys: string[] = [];
  
  for (const key of requiredKeys) {
    if (!import.meta.env[key]) {
      missingKeys.push(key);
    }
  }

  if (missingKeys.length > 0) {
    console.error('❌ Missing Firebase configuration:', missingKeys);
    throw new Error(
      `Missing required Firebase configuration. Please check your .env file. Missing: ${missingKeys.join(', ')}`
    );
  }

  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  };
}

// ==================== INITIALIZATION ====================

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let messaging: Messaging | null = null;
let functions: Functions | null = null;
let remoteConfig: RemoteConfig | null = null;
let analytics: Analytics | null = null;

let firebaseInitialized = false;
let initializationError: Error | null = null;

export function initializeFirebase(): boolean {
  try {
    // Prevent double initialization
    if (firebaseInitialized && app) {
      return true;
    }

    const config = validateConfig();
    
    // Initialize Firebase App
    app = initializeApp(config);
    
    // Initialize Auth
    auth = getAuth(app);
    
    // Initialize Firestore
    db = getFirestore(app);
    
    // Initialize Storage
    storage = getStorage(app);
    
    // Initialize Functions
    functions = getFunctions(app);
    
    // Initialize Remote Config
    remoteConfig = getRemoteConfig(app);
    
    // Initialize Analytics (only in production)
    if (import.meta.env.PROD && config.measurementId) {
      try {
        analytics = getAnalytics(app);
      } catch (e) {
        console.warn('Analytics initialization failed:', e);
      }
    }
    
    // Initialize Messaging (only if supported)
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        messaging = getMessaging(app);
      } catch (e) {
        console.warn('Messaging initialization failed:', e);
      }
    }

    firebaseInitialized = true;
    console.log('✅ Firebase initialized successfully');
    return true;
    
  } catch (error) {
    initializationError = error as Error;
    console.error('❌ Firebase initialization failed:', error);
    return false;
  }
}

// Initialize on module load
initializeFirebase();

// ==================== PERSISTENCE ====================

// Enable Firestore offline persistence
if (db && typeof window !== 'undefined') {
  enableMultiTabIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
    } else if (err.code === 'unimplemented') {
      console.warn('Browser does not support offline persistence');
    }
  });
}

// ==================== REMOTE CONFIG ====================

const defaultRemoteConfig = {
  delivery_fee_base: 50,
  delivery_fee_per_km: 15,
  free_delivery_threshold: 2000,
  gst_percentage: 16,
  min_order_amount: 200,
  enable_cod: true,
  enable_jazzcash: true,
  enable_easypaisa: true,
  enable_cards: true,
  theme_primary_color: '#FF6B35',
  theme_secondary_color: '#2EC4B6',
  banner_text: 'Welcome to Raahi! Fresh food delivered fast.',
  promo_code_enabled: true,
  loyalty_points_enabled: true,
  referral_enabled: true,
  maintenance_mode: false,
  maintenance_message: 'We are under maintenance. Please try again later.',
  max_order_amount: 50000,
  max_items_per_order: 50,
  rate_limit_requests_per_minute: 60,
};

if (remoteConfig) {
  remoteConfig.defaultConfig = defaultRemoteConfig;
  
  // Fetch and activate remote config
  fetchAndActivate(remoteConfig)
    .then(() => console.log('✅ Remote Config activated'))
    .catch((err) => console.warn('Remote Config fetch failed:', err));
}

// Helper to get remote config value
export function getRemoteConfigValue<T>(key: string, defaultValue: T): T {
  if (!remoteConfig) return defaultValue;
  
  try {
    const value = remoteConfig.getValue(key);
    if (value && value.asString()) {
      // Try to parse as JSON for objects/arrays
      try {
        return JSON.parse(value.asString()) as T;
      } catch {
        // Return as string if not JSON
        return value.asString() as unknown as T;
      }
    }
  } catch (e) {
    console.warn(`Failed to get remote config value for ${key}:`, e);
  }
  
  return defaultValue;
}

// ==================== FCM TOKEN ====================

export async function requestFCMToken(): Promise<string | null> {
  if (!messaging) {
    console.warn('FCM not initialized');
    return null;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const vapidKey = import.meta.env.VITE_FCM_VAPID_KEY;
      if (!vapidKey) {
        console.warn('VAPID key not configured');
        return null;
      }
      
      const token = await getToken(messaging, { vapidKey });
      return token;
    }
    return null;
  } catch (error) {
    console.error('FCM Token error:', error);
    return null;
  }
}

// Foreground message handler
if (messaging) {
  onMessage(messaging, (payload) => {
    console.log('Message received:', payload);
    
    // Show notification if permission granted
    if (Notification.permission === 'granted' && payload.notification) {
      new Notification(payload.notification.title || 'Raahi', {
        body: payload.notification.body,
        icon: '/icon-192x192.png',
        badge: '/icon-72x72.png',
        data: payload.data,
      });
    }
  });
}

// ==================== ANALYTICS ====================

export function trackEvent(eventName: string, params?: Record<string, any>): void {
  if (!analytics) {
    console.log('📊 Analytics event (dev):', eventName, params);
    return;
  }
  
  try {
    logEvent(analytics, eventName, params);
  } catch (e) {
    console.warn('Analytics tracking failed:', e);
  }
}

// ==================== ERROR HANDLING ====================

export function isFirebaseReady(): boolean {
  return firebaseInitialized && app !== null;
}

export function getFirebaseError(): Error | null {
  return initializationError;
}

// ==================== EXPORTS ====================

export { 
  app, 
  auth, 
  db, 
  storage, 
  messaging, 
  functions, 
  remoteConfig, 
  analytics,
  RecaptchaVerifier, 
  signInWithPhoneNumber 
};

export default app;
