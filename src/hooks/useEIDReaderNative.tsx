import { useState, useRef } from 'react';
import { BleClient, BleDevice } from '@capacitor-community/bluetooth-le';
import { toast } from 'sonner';

interface EIDReaderHook {
  isConnected: boolean;
  deviceName: string | null;
  batteryLevel: number | null;
  isScanning: boolean;
  connectReader: () => Promise<void>;
  disconnectReader: () => void;
}

const EID_SERVICE_UUID = '0000fff0-0000-1000-8000-00805f9b34fb';
const EID_CHARACTERISTIC_UUID = '0000fff1-0000-1000-8000-00805f9b34fb';
const BATTERY_SERVICE_UUID = '0000180f-0000-1000-8000-00805f9b34fb';
const BATTERY_CHARACTERISTIC_UUID = '00002a19-0000-1000-8000-00805f9b34fb';

export function useEIDReaderNative(): EIDReaderHook {
  const [isConnected, setIsConnected] = useState(false);
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const deviceRef = useRef<BleDevice | null>(null);

  const handleEIDData = (value: DataView) => {
    try {
      const decoder = new TextDecoder();
      const rawData = decoder.decode(value.buffer);
      
      // Extract EID number (15 digits)
      const eidMatch = rawData.match(/\d{15}/);
      if (eidMatch) {
        const eidNumber = eidMatch[0];
        
        // Dispatch custom event that LotEntry listens to
        window.dispatchEvent(new CustomEvent('eid-scanned', {
          detail: { eidNumber }
        }));
        
        setIsScanning(false);
      }
    } catch (error) {
      console.error('Error processing EID data:', error);
    }
  };

  const connectReader = async () => {
    try {
      // Initialize BLE
      await BleClient.initialize();

      // Request device
      const device = await BleClient.requestDevice({
        services: [EID_SERVICE_UUID],
        optionalServices: [BATTERY_SERVICE_UUID],
      });

      deviceRef.current = device;
      setDeviceName(device.name || 'EID Reader');

      // Connect to device
      await BleClient.connect(device.deviceId, () => {
        // Disconnect callback
        setIsConnected(false);
        setDeviceName('');
        setBatteryLevel(null);
        deviceRef.current = null;
      });

      setIsConnected(true);

      // Start notifications for EID data
      await BleClient.startNotifications(
        device.deviceId,
        EID_SERVICE_UUID,
        EID_CHARACTERISTIC_UUID,
        handleEIDData
      );

      setIsScanning(true);

      // Try to read battery level
      try {
        const batteryData = await BleClient.read(
          device.deviceId,
          BATTERY_SERVICE_UUID,
          BATTERY_CHARACTERISTIC_UUID
        );
        const battery = batteryData.getUint8(0);
        setBatteryLevel(battery);
      } catch (error) {
        // Battery service not available
        console.log('Battery service not available');
      }

      toast.success('EID Reader Connected', {
        description: `Connected to ${device.name || 'scanner'}`,
      });
    } catch (error: any) {
      console.error('Error connecting to EID reader:', error);
      toast.error('Connection Failed', {
        description: error.message || 'Could not connect to EID reader',
      });
    }
  };

  const disconnectReader = () => {
    if (!deviceRef.current) return;

    try {
      BleClient.stopNotifications(
        deviceRef.current.deviceId,
        EID_SERVICE_UUID,
        EID_CHARACTERISTIC_UUID
      ).catch(console.error);
      
      BleClient.disconnect(deviceRef.current.deviceId).catch(console.error);
      
      setIsConnected(false);
      setDeviceName(null);
      setBatteryLevel(null);
      setIsScanning(false);
      deviceRef.current = null;

      toast.info('EID Reader Disconnected');
    } catch (error) {
      console.error('Error disconnecting:', error);
    }
  };

  return {
    isConnected,
    deviceName,
    batteryLevel,
    isScanning,
    connectReader,
    disconnectReader,
  };
}
