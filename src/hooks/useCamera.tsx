import { useState } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { isNativePlatform } from '@/utils/platform';
import { toast } from 'sonner';

export function useCamera() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const requestPermission = async (): Promise<boolean> => {
    if (!isNativePlatform()) {
      // Web - check media devices
      try {
        await navigator.mediaDevices.getUserMedia({ video: true });
        setHasPermission(true);
        return true;
      } catch (error) {
        setHasPermission(false);
        return false;
      }
    }

    // Native - Capacitor handles permissions automatically on first use
    setHasPermission(true);
    return true;
  };

  const takePicture = async (): Promise<string | null> => {
    if (!isNativePlatform()) {
      // Web - return null to indicate should use CameraView component
      return null;
    }

    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      return image.dataUrl || null;
    } catch (error: any) {
      if (error.message !== 'User cancelled photos app') {
        toast.error('Camera Error', {
          description: 'Failed to capture photo',
        });
      }
      return null;
    }
  };

  return {
    takePicture,
    hasPermission,
    requestPermission,
    isNative: isNativePlatform(),
  };
}
