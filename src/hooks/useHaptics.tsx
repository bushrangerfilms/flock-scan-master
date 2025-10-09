import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { isNativePlatform } from '@/utils/platform';

export function useHaptics() {
  const triggerImpact = async (style: ImpactStyle = ImpactStyle.Medium) => {
    if (!isNativePlatform()) return;
    
    try {
      await Haptics.impact({ style });
    } catch (error) {
      console.warn('Haptics not available:', error);
    }
  };

  const triggerNotification = async (type: NotificationType = NotificationType.Success) => {
    if (!isNativePlatform()) return;
    
    try {
      await Haptics.notification({ type });
    } catch (error) {
      console.warn('Haptics not available:', error);
    }
  };

  const triggerSelection = async () => {
    if (!isNativePlatform()) return;
    
    try {
      await Haptics.selectionStart();
      setTimeout(() => Haptics.selectionEnd(), 100);
    } catch (error) {
      console.warn('Haptics not available:', error);
    }
  };

  return {
    impact: triggerImpact,
    notification: triggerNotification,
    selection: triggerSelection,
  };
}
