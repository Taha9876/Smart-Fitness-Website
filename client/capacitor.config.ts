import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.healthtrack.app',
  appName: 'HealthTrack',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // Allow navigation to Supabase for auth callbacks
    allowNavigation: ['mnxuktqcqpcitynnbwhw.supabase.co'],
  },
  plugins: {
    StatusBar: {
      backgroundColor: '#0a0a1a',
      style: 'DARK',
    },
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#0a0a1a',
      showSpinner: true,
      spinnerColor: '#6c63ff',
    },
    Keyboard: {
      resize: 'none',
      resizeOnFullScreen: false,
    },
  },
  // Set the background color of the WebView to match the app theme
  backgroundColor: '#0a0e1a',
};

export default config;
