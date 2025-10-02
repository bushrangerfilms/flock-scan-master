import { useState, useCallback, useEffect } from "react";

// Extend Navigator interface for Web Bluetooth API
declare global {
  interface Navigator {
    bluetooth: {
      requestDevice: (options?: any) => Promise<any>;
    };
  }
}

interface EIDReaderHook {
  isConnected: boolean;
  deviceName: string | null;
  batteryLevel: number | null;
  connectReader: () => Promise<void>;
  disconnectReader: () => void;
  isScanning: boolean;
}

export const useEIDReader = (): EIDReaderHook => {
  const [isConnected, setIsConnected] = useState(false);
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [device, setDevice] = useState<any>(null);
  const [characteristic, setCharacteristic] = useState<any>(null);

  // Allflex AWR250 Bluetooth specifications
  const READER_SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb'; // Common UART service
  const READER_CHAR_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb'; // Common UART characteristic
  const BATTERY_SERVICE_UUID = '0000180f-0000-1000-8000-00805f9b34fb';
  const BATTERY_CHAR_UUID = '00002a19-0000-1000-8000-00805f9b34fb';

  const connectReader = useCallback(async () => {
    try {
      if (!navigator.bluetooth) {
        throw new Error('Web Bluetooth API not supported in this browser');
      }

      console.log('Requesting Bluetooth device...');
      
      // Request device with AWR250 filter
      const selectedDevice = await navigator.bluetooth.requestDevice({
        filters: [
          { namePrefix: 'AWR' }, // Allflex readers typically start with AWR
          { namePrefix: 'Allflex' },
        ],
        optionalServices: [READER_SERVICE_UUID, BATTERY_SERVICE_UUID]
      });

      console.log('Device selected:', selectedDevice.name);
      setDeviceName(selectedDevice.name || 'EID Reader');

      // Connect to GATT server
      const server = await selectedDevice.gatt?.connect();
      if (!server) throw new Error('Failed to connect to GATT server');

      console.log('Connected to GATT server');

      // Get primary service for EID data
      const service = await server.getPrimaryService(READER_SERVICE_UUID);
      const char = await service.getCharacteristic(READER_CHAR_UUID);
      
      // Start notifications for incoming EID data
      await char.startNotifications();
      char.addEventListener('characteristicvaluechanged', handleEIDData);
      
      setCharacteristic(char);

      // Try to read battery level
      try {
        const batteryService = await server.getPrimaryService(BATTERY_SERVICE_UUID);
        const batteryChar = await batteryService.getCharacteristic(BATTERY_CHAR_UUID);
        const batteryValue = await batteryChar.readValue();
        const level = batteryValue.getUint8(0);
        setBatteryLevel(level);
        console.log('Battery level:', level + '%');
      } catch (e) {
        console.log('Battery service not available');
      }

      // Handle disconnection
      selectedDevice.addEventListener('gattserverdisconnected', handleDisconnect);

      setDevice(selectedDevice);
      setIsConnected(true);
      
      console.log('EID Reader connected successfully');

    } catch (error) {
      console.error('Error connecting to EID reader:', error);
      throw error;
    }
  }, []);

  const handleEIDData = (event: Event) => {
    const target = event.target as any;
    const value = target.value;
    
    if (!value) return;

    // Parse EID tag data
    const decoder = new TextDecoder();
    const tagData = decoder.decode(value);
    
    console.log('Raw EID data received:', tagData);

    // AWR250 typically sends 15 or 16 digit EID numbers
    // Format might include prefix bytes - extract the actual number
    const eidMatch = tagData.match(/\d{15,16}/);
    
    if (eidMatch) {
      const eidNumber = eidMatch[0];
      console.log('EID Tag scanned:', eidNumber);
      
      // Flash scanning indicator
      setIsScanning(true);
      setTimeout(() => setIsScanning(false), 500);
      
      // Dispatch event for the scanning interface
      window.dispatchEvent(new CustomEvent('eid-scanned', { 
        detail: { tagNumber: eidNumber } 
      }));
    } else {
      console.log('Could not parse EID number from data');
    }
  };

  const handleDisconnect = () => {
    console.log('EID Reader disconnected');
    setIsConnected(false);
    setDeviceName(null);
    setBatteryLevel(null);
    setDevice(null);
    setCharacteristic(null);
  };

  const disconnectReader = useCallback(async () => {
    try {
      if (characteristic) {
        await characteristic.stopNotifications();
        characteristic.removeEventListener('characteristicvaluechanged', handleEIDData);
      }
      
      if (device?.gatt?.connected) {
        device.gatt.disconnect();
      }
      
      handleDisconnect();
      console.log('EID Reader disconnected by user');
    } catch (error) {
      console.error('Error disconnecting EID reader:', error);
    }
  }, [device, characteristic]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (device?.gatt?.connected) {
        device.gatt.disconnect();
      }
    };
  }, [device]);

  return {
    isConnected,
    deviceName,
    batteryLevel,
    connectReader,
    disconnectReader,
    isScanning,
  };
};
