import { useState, useEffect } from 'react';
import { Network } from '@capacitor/network';
import { isNativePlatform } from '@/utils/platform';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (!isNativePlatform()) {
      // Web - use window.navigator
      const updateOnlineStatus = () => setIsOnline(navigator.onLine);
      
      window.addEventListener('online', updateOnlineStatus);
      window.addEventListener('offline', updateOnlineStatus);
      
      return () => {
        window.removeEventListener('online', updateOnlineStatus);
        window.removeEventListener('offline', updateOnlineStatus);
      };
    }

    // Native - use Capacitor Network plugin
    let mounted = true;

    const checkStatus = async () => {
      const status = await Network.getStatus();
      if (mounted) {
        setIsOnline(status.connected);
      }
    };

    checkStatus();

    Network.addListener('networkStatusChange', (status) => {
      if (mounted) {
        setIsOnline(status.connected);
      }
    });

    return () => {
      mounted = false;
      Network.removeAllListeners();
    };
  }, []);

  return { isOnline, isOffline: !isOnline };
}
