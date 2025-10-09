import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, Check, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { TagConfirmDialog } from "./TagConfirmDialog";
import { CameraView } from "./CameraView";

interface ScanningInterfaceProps {
  lotId: string;
  lotNumber: string;
  sellerName: string;
  stockType: string;
  totalCount: number;
  scannedCount: number;
  onNewLot: () => void;
  onTagScanned: () => void;
}

export const ScanningInterface = ({
  lotId,
  lotNumber,
  sellerName,
  stockType,
  totalCount,
  scannedCount,
  onNewLot,
  onTagScanned,
}: ScanningInterfaceProps) => {
  const { canScan, isReadOnly } = useAuth();
  const [eidInput, setEidInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [detectedTagNumber, setDetectedTagNumber] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [lastScannedTag, setLastScannedTag] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scanInProgressRef = useRef(false);

  useEffect(() => {
    // Auto-focus input for scanner
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (scannedCount === totalCount && totalCount > 0) {
      toast.success("Lot Complete!", {
        description: `All ${totalCount} ${stockType} have been scanned.`,
        duration: 5000,
      });
    }
  }, [scannedCount, totalCount, stockType]);

  const handleScanSubmit = useCallback(async (eidNumber: string, method: 'scanner' | 'manual' | 'photo') => {
    if (!eidNumber.trim()) {
      console.log('Empty EID number, ignoring');
      return;
    }

    // Prevent duplicate rapid scans
    if (scanInProgressRef.current) {
      console.log('Scan already in progress, ignoring duplicate');
      return;
    }

    // Check permission
    if (!canScan) {
      console.log('User does not have scan permission');
      toast.error("Permission Denied", {
        description: "You don't have permission to scan tags.",
      });
      return;
    }

    console.log(`Starting scan submission for ${eidNumber} via ${method}`);
    scanInProgressRef.current = true;
    setIsScanning(true);
    setLastScannedTag(eidNumber.trim());
    
    try {
      console.log('Attempting to insert tag:', eidNumber.trim(), 'for lot:', lotId);
      
      const { error } = await supabase
        .from("scanned_tags")
        .insert({
          lot_id: lotId,
          eid_number: eidNumber.trim(),
          scan_method: method,
        });

      if (error) {
        console.error('Insert error:', error);
        if (error.code === '23505') {
          toast.error("Duplicate Tag", {
            description: "This EID has already been scanned for this lot.",
          });
        } else {
          throw error;
        }
      } else {
        console.log('Tag successfully inserted');
        toast.success("Tag Scanned", {
          description: `EID ${eidNumber.trim()} recorded successfully.`,
        });
        onTagScanned();
        setEidInput("");
      }
    } catch (error) {
      console.error("Error scanning tag:", error);
      toast.error("Scan Failed", {
        description: "Could not record the tag. Please try again.",
      });
    } finally {
      setIsScanning(false);
      scanInProgressRef.current = false;
      inputRef.current?.focus();
    }
  }, [lotId, canScan, onTagScanned]);

  // Listen for EID scanner input - must come after handleScanSubmit definition
  useEffect(() => {
    const handleEIDScan = (event: CustomEvent) => {
      const tagNumber = event.detail?.tagNumber;
      console.log('EID scanner event received in ScanningInterface:', tagNumber);
      
      if (tagNumber && !scanInProgressRef.current) {
        console.log('Processing scanner input:', tagNumber);
        handleScanSubmit(tagNumber, 'scanner');
      } else if (scanInProgressRef.current) {
        console.log('Scan in progress, ignoring duplicate scanner input');
      }
    };

    console.log('Setting up EID scanner listener for lot:', lotId);
    window.addEventListener('eid-scanned', handleEIDScan as EventListener);
    
    return () => {
      console.log('Removing EID scanner listener');
      window.removeEventListener('eid-scanned', handleEIDScan as EventListener);
    };
  }, [lotId, handleScanSubmit]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleScanSubmit(eidInput, 'manual');
  };

  const handleCameraClick = () => {
    setShowCamera(true);
  };

  const handleCameraCapture = async (imageData: string) => {
    setShowCamera(false);
    setIsProcessingPhoto(true);
    await processPhotoWithAI(imageData);
  };

  const handleCameraClose = () => {
    setShowCamera(false);
  };

  const processPhotoWithAI = async (imageData: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('read-tag-from-photo', {
        body: { imageData }
      });

      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }

      if (data?.error) {
        toast.error("Tag Reading Failed", {
          description: data.error,
        });
        setIsProcessingPhoto(false);
        return;
      }

      if (!data?.tagNumber) {
        toast.error("No Tag Detected", {
          description: "Could not read a tag number. Please try again.",
        });
        setIsProcessingPhoto(false);
        return;
      }

      // Show confirmation dialog with detected number
      setDetectedTagNumber(data.tagNumber);
      setConfirmDialogOpen(true);
      setIsProcessingPhoto(false);

    } catch (error) {
      console.error('Error processing photo:', error);
      toast.error("Processing Failed", {
        description: "Could not process the photo. Please try again.",
      });
      setIsProcessingPhoto(false);
    }
  };

  const handleConfirmTag = () => {
    setConfirmDialogOpen(false);
    handleScanSubmit(detectedTagNumber, 'photo');
    setDetectedTagNumber("");
  };

  const handleCancelTag = () => {
    setConfirmDialogOpen(false);
    setDetectedTagNumber("");
  };

  const isComplete = scannedCount >= totalCount;
  const progress = totalCount > 0 ? (scannedCount / totalCount) * 100 : 0;

  return (
    <div className="min-h-screen p-6 flex flex-col">
      <div className="mb-6">
        <h1 className="mb-2">EID Tag Scanning</h1>
        <p className="text-muted-foreground text-lg">
          Scanning lot {lotNumber} - {sellerName}
        </p>
      </div>

      {/* Progress Card */}
      <Card className="p-8 mb-6 shadow-lg bg-gradient-to-br from-card to-secondary/20">
        <div className="text-center mb-4">
          <p className="text-lg text-muted-foreground mb-2">
            Lot {lotNumber} - {sellerName}
          </p>
          <div className="flex items-center justify-center gap-4">
            <span className="text-7xl font-bold text-progress-complete">
              {scannedCount}
            </span>
            <span className="text-5xl font-bold text-progress-total">-</span>
            <span className="text-7xl font-bold text-progress-total">
              {totalCount}
            </span>
          </div>
          <p className="text-xl text-muted-foreground mt-4">
            Scanned - Total ({stockType})
          </p>
          {isComplete && (
            <div className="mt-4 flex items-center justify-center gap-2 text-primary">
              <Check className="w-8 h-8" />
              <span className="text-2xl font-semibold">Complete!</span>
            </div>
          )}
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-500 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </Card>

      {/* Scanner Input Card */}
      <Card className="p-6 mb-6 shadow-lg">
        <h2 className="mb-4 text-xl">EID Scanner</h2>
        {lastScannedTag && (
          <div className="mb-4 p-4 bg-primary/10 border-2 border-primary rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Last Scanned Tag:</p>
            <p className="text-2xl font-mono font-bold text-primary">{lastScannedTag}</p>
          </div>
        )}
        {isReadOnly ? (
          <div className="flex items-center justify-center gap-3 p-8 bg-muted rounded-lg">
            <Lock className="w-6 h-6 text-muted-foreground" />
            <p className="text-lg text-muted-foreground">
              Read-only access - Contact admin for scanning permissions
            </p>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="flex gap-3">
            <Input
              ref={inputRef}
              type="text"
              placeholder="Scan EID or type number"
              value={eidInput}
              onChange={(e) => setEidInput(e.target.value)}
              disabled={isScanning}
              className="text-xl h-16 border-2 border-primary focus:ring-2 focus:ring-primary"
            />
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="h-16 w-16 border-2 border-primary"
              onClick={handleCameraClick}
              disabled={isProcessingPhoto || isScanning}
            >
              <Camera className="w-6 h-6" />
            </Button>
          </form>
        )}
      </Card>

      {/* Camera View */}
      {showCamera && (
        <CameraView
          onCapture={handleCameraCapture}
          onClose={handleCameraClose}
        />
      )}

      {/* Tag Confirmation Dialog */}
      <TagConfirmDialog
        open={confirmDialogOpen}
        tagNumber={detectedTagNumber}
        onConfirm={handleConfirmTag}
        onCancel={handleCancelTag}
      />

      {/* Processing Overlay */}
      {isProcessingPhoto && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <Card className="p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-xl font-semibold">Reading tag number...</p>
            </div>
          </Card>
        </div>
      )}

      {/* New Lot Button */}
      <Button
        onClick={onNewLot}
        size="lg"
        variant="secondary"
        className="w-full h-16 text-xl"
      >
        Start New Lot
      </Button>
    </div>
  );
};
