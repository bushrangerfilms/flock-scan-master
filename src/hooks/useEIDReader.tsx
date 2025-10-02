import { useState, useCallback } from "react";

// Extend Navigator interface for Web Serial API
declare global {
  interface Navigator {
    serial: {
      requestPort: (options?: any) => Promise<any>;
      getPorts: () => Promise<any[]>;
    };
  }
}

interface EIDReaderHook {
  isConnected: boolean;
  deviceName: string | null;
  connectReader: () => Promise<void>;
  disconnectReader: () => void;
}

export const useEIDReader = (): EIDReaderHook => {
  const [isConnected, setIsConnected] = useState(false);
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [port, setPort] = useState<any | null>(null);

  const connectReader = useCallback(async () => {
    try {
      // Check if Web Serial API is available
      if (!('serial' in navigator)) {
        throw new Error('Web Serial API not supported in this browser');
      }

      // Request a serial port (USB connection)
      const selectedPort = await (navigator as any).serial.requestPort({
        filters: [
          // Allflex AWR250 USB VID/PID - you may need to adjust these
          { usbVendorId: 0x067B }, // Common FTDI chip vendor ID
        ]
      });

      // Open the serial port with typical EID reader settings
      await selectedPort.open({ 
        baudRate: 9600,
        dataBits: 8,
        stopBits: 1,
        parity: 'none'
      });

      const info = selectedPort.getInfo();
      setPort(selectedPort);
      setIsConnected(true);
      setDeviceName(`EID Reader (${info.usbProductId || 'Unknown'})`);

      // Set up reader for incoming data
      startReading(selectedPort);

    } catch (error) {
      console.error('Error connecting to EID reader:', error);
      throw error;
    }
  }, []);

  const startReading = async (serialPort: any) => {
    try {
      const reader = serialPort.readable?.getReader();
      if (!reader) return;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        // Process the EID tag data
        if (value) {
          const tagData = new TextDecoder().decode(value);
          console.log('EID Tag scanned:', tagData);
          
          // Dispatch custom event that can be listened to in ScanningInterface
          window.dispatchEvent(new CustomEvent('eid-scanned', { 
            detail: { tagNumber: tagData.trim() } 
          }));
        }
      }
    } catch (error) {
      console.error('Error reading from EID reader:', error);
    }
  };

  const disconnectReader = useCallback(async () => {
    try {
      if (port) {
        await port.close();
        setPort(null);
        setIsConnected(false);
        setDeviceName(null);
      }
    } catch (error) {
      console.error('Error disconnecting EID reader:', error);
    }
  }, [port]);

  return {
    isConnected,
    deviceName,
    connectReader,
    disconnectReader,
  };
};
