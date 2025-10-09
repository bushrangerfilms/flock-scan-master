import { useState, useEffect } from 'react';
import { isNativePlatform, isIOS, isAndroid, isWeb, isMobileDevice } from '@/utils/platform';

export function usePlatform() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobileWidth = window.innerWidth < 768;
      const nativeMobile = isMobileDevice();
      setIsMobile(mobileWidth || nativeMobile);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return {
    isNative: isNativePlatform(),
    isIOS: isIOS(),
    isAndroid: isAndroid(),
    isWeb: isWeb(),
    isMobile,
    isMobileDevice: isMobileDevice(),
  };
}
