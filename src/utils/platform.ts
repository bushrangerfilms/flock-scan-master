import { Capacitor } from '@capacitor/core';

export const getPlatform = () => Capacitor.getPlatform();

export const isNativePlatform = () => Capacitor.isNativePlatform();

export const isIOS = () => getPlatform() === 'ios';

export const isAndroid = () => getPlatform() === 'android';

export const isWeb = () => getPlatform() === 'web';

export const isMobileDevice = () => {
  return isIOS() || isAndroid();
};
