import { CapacitorConfig } from '@capacitor/core';

const config: CapacitorConfig = {
  appId: 'app.lovable.b4ad351d4c8e43acae85bdfc95823ddc',
  appName: 'flock-scan-master',
  webDir: 'dist',
  // Comment out server config for production builds that run locally on device
  // Uncomment for development with hot-reload from Lovable
  // server: {
  //   url: 'https://b4ad351d-4c8e-43ac-ae85-bdfc95823ddc.lovableproject.com?forceHideBadge=true',
  //   cleartext: true
  // },
  plugins: {
    App: {
      appUrlOpen: {
        customScheme: 'flockscan'
      }
    }
  }
};

export default config;
