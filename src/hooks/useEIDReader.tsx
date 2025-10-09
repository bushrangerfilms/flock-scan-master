import { isNativePlatform } from "@/utils/platform";
import { useEIDReaderNative } from "./useEIDReaderNative";
import { useEIDReaderWeb } from "./useEIDReaderWeb";

interface EIDReaderHook {
  isConnected: boolean;
  deviceName: string | null;
  batteryLevel: number | null;
  connectReader: () => Promise<void>;
  disconnectReader: () => void;
  isScanning: boolean;
}

export const useEIDReader = (): EIDReaderHook => {
  // Use native Bluetooth on mobile, Web Bluetooth on desktop
  const nativeReader = useEIDReaderNative();
  const webReader = useEIDReaderWeb();
  
  return isNativePlatform() ? nativeReader : webReader;
};
