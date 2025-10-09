import { useEffect } from 'react';
import { StatusBar, Style } from '@capacitor/status-bar';
import { isNativePlatform } from '@/utils/platform';

export function useStatusBar() {
  const setLight = async () => {
    if (!isNativePlatform()) return;
    try {
      await StatusBar.setStyle({ style: Style.Light });
    } catch (error) {
      console.warn('StatusBar not available:', error);
    }
  };

  const setDark = async () => {
    if (!isNativePlatform()) return;
    try {
      await StatusBar.setStyle({ style: Style.Dark });
    } catch (error) {
      console.warn('StatusBar not available:', error);
    }
  };

  const hide = async () => {
    if (!isNativePlatform()) return;
    try {
      await StatusBar.hide();
    } catch (error) {
      console.warn('StatusBar not available:', error);
    }
  };

  const show = async () => {
    if (!isNativePlatform()) return;
    try {
      await StatusBar.show();
    } catch (error) {
      console.warn('StatusBar not available:', error);
    }
  };

  return {
    setLight,
    setDark,
    hide,
    show,
  };
}

// Auto-manage status bar based on theme
export function useAutoStatusBar() {
  const { setLight, setDark } = useStatusBar();

  useEffect(() => {
    if (!isNativePlatform()) return;

    // Check for dark mode
    const isDark = document.documentElement.classList.contains('dark');
    
    if (isDark) {
      setLight(); // Light text on dark background
    } else {
      setDark(); // Dark text on light background
    }

    // Watch for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          if (isDark) {
            setLight();
          } else {
            setDark();
          }
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, [setLight, setDark]);
}
