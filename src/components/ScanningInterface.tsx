import { useState, useEffect, useRef, useCallback } from "react";
import { NotificationType } from "@capacitor/haptics";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, Check, Lock, Trash2, ChevronDown, Bluetooth, BluetoothOff, Battery, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useEIDReader } from "@/hooks/useEIDReader";
import { useHaptics } from "@/hooks/useHaptics";
import { TagConfirmDialog } from "./TagConfirmDialog";
import { CameraView } from "./CameraView";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatDistanceToNow } from "date-fns";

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

interface ScannedTag {
  id: string;
  eid_number: string;
  scanned_at: string;
  scan_method: 'scanner' | 'manual' | 'photo';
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
  const { canScan, isReadOnly, hasRole } = useAuth();
  const { 
    isConnected, 
    deviceName, 
    batteryLevel, 
    connectReader, 
    disconnectReader, 
    isScanning: isScannerActive 
  } = useEIDReader();
  const { notification } = useHaptics();
  const [eidInput, setEidInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [detectedTagNumber, setDetectedTagNumber] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [lastScannedTag, setLastScannedTag] = useState("");
  const [scannedTags, setScannedTags] = useState<ScannedTag[]>([]);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clearAllDialogOpen, setClearAllDialogOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<ScannedTag | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scanInProgressRef = useRef(false);

  // Fetch scanned tags for this lot
  const fetchScannedTags = useCallback(async () => {
    const { data, error } = await supabase
      .from("scanned_tags")
      .select("id, eid_number, scanned_at, scan_method")
      .eq("lot_id", lotId)
      .order("scanned_at", { ascending: false });

    if (error) {
      console.error("Error fetching tags:", error);
    } else {
      setScannedTags((data as ScannedTag[]) || []);
    }
  }, [lotId]);

  useEffect(() => {
    fetchScannedTags();
    
    // Set up real-time subscription
    const channel = supabase
      .channel(`scanned_tags_${lotId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'scanned_tags',
          filter: `lot_id=eq.${lotId}`
        },
        () => {
          fetchScannedTags();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [lotId, fetchScannedTags]);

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
        
        // Trigger haptic feedback on successful scan
        notification(NotificationType.Success);
        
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

  const handleDeleteClick = (tag: ScannedTag) => {
    setTagToDelete(tag);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!tagToDelete) return;

    try {
      const { error } = await supabase
        .from("scanned_tags")
        .delete()
        .eq("id", tagToDelete.id);

      if (error) throw error;

      toast.success("Tag Deleted", {
        description: `EID ${tagToDelete.eid_number} removed successfully.`,
      });
      
      await fetchScannedTags(); // Refresh tag list
      onTagScanned(); // Refresh count
      setDeleteDialogOpen(false);
      setTagToDelete(null);
    } catch (error) {
      console.error("Error deleting tag:", error);
      toast.error("Delete Failed", {
        description: "Could not delete the tag. Please try again.",
      });
    }
  };

  const handleClearAllClick = () => {
    setClearAllDialogOpen(true);
  };

  const handleConfirmClearAll = async () => {
    try {
      const { error } = await supabase
        .from("scanned_tags")
        .delete()
        .eq("lot_id", lotId);

      if (error) throw error;

      toast.success("All Tags Cleared", {
        description: `All ${scannedTags.length} tags removed successfully.`,
      });
      
      await fetchScannedTags(); // Refresh tag list
      onTagScanned(); // Refresh count
      setClearAllDialogOpen(false);
    } catch (error) {
      console.error("Error clearing tags:", error);
      toast.error("Clear Failed", {
        description: "Could not clear tags. Please try again.",
      });
    }
  };

  const getScanMethodBadge = (method: string) => {
    const variants = {
      scanner: { variant: "default" as const, label: "Scanner" },
      manual: { variant: "secondary" as const, label: "Manual" },
      photo: { variant: "outline" as const, label: "Photo" },
    };
    const config = variants[method as keyof typeof variants] || variants.manual;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const handleConnectScanner = async () => {
    try {
      await connectReader();
      toast.success("Scanner Connected", {
        description: `Connected to ${deviceName || 'EID Reader'}`,
      });
    } catch (error: any) {
      console.error('Error connecting scanner:', error);
      if (error.message?.includes('not supported')) {
        toast.error("Bluetooth Not Supported", {
          description: "Your browser doesn't support Web Bluetooth. Try Chrome or Edge.",
        });
      } else if (error.name === 'NotFoundError') {
        toast.error("No Scanner Found", {
          description: "No Bluetooth scanner found. Make sure it's powered on and in pairing mode.",
        });
      } else {
        toast.error("Connection Failed", {
          description: "Could not connect to scanner. Please try again.",
        });
      }
    }
  };

  const handleDisconnectScanner = () => {
    disconnectReader();
    toast.info("Scanner Disconnected", {
      description: "EID scanner has been disconnected.",
    });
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

      {/* Scanner Connection Card */}
      {canScan && (
        <Card className="p-6 mb-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {isConnected ? (
                <Bluetooth className="w-6 h-6 text-primary" />
              ) : (
                <BluetoothOff className="w-6 h-6 text-muted-foreground" />
              )}
              <div>
                <h2 className="text-xl font-semibold">Bluetooth Scanner</h2>
                <p className="text-sm text-muted-foreground">
                  {isConnected 
                    ? `Connected to ${deviceName}` 
                    : 'Connect your AWR250 EID scanner'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isConnected && batteryLevel !== null && (
                <div className="flex items-center gap-2 px-3 py-1 bg-secondary rounded-full">
                  <Battery className="w-4 h-4" />
                  <span className="text-sm font-medium">{batteryLevel}%</span>
                </div>
              )}
              {isConnected && isScannerActive && (
                <div className="flex items-center gap-2 px-3 py-1 bg-primary/20 rounded-full animate-pulse">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Scanning</span>
                </div>
              )}
              <Badge variant={isConnected ? "default" : "secondary"}>
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>
          
          <div className="flex gap-3">
            {isConnected ? (
              <Button 
                onClick={handleDisconnectScanner}
                variant="outline"
                size="lg"
                className="flex-1"
              >
                <BluetoothOff className="w-4 h-4 mr-2" />
                Disconnect Scanner
              </Button>
            ) : (
              <Button 
                onClick={handleConnectScanner}
                size="lg"
                className="flex-1"
              >
                <Bluetooth className="w-4 h-4 mr-2" />
                Connect EID Scanner
              </Button>
            )}
          </div>
          
          <div className="mt-4 p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Instructions:</strong> Press the Connect button and select your AWR250 scanner from the list. 
              Once connected, scan tags normally and they'll be automatically recorded. 
              You can also manually enter tag numbers below.
            </p>
          </div>
        </Card>
      )}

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

      {/* Manage Tags Section */}
      {canScan && (
        <Card className="p-6 mb-6 shadow-lg">
          <Collapsible open={tagsOpen} onOpenChange={setTagsOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full flex justify-between items-center p-4 h-auto hover:bg-accent"
              >
                <div className="flex items-center gap-2">
                  <h2 className="text-xl">Manage Scanned Tags</h2>
                  <Badge variant="secondary">{scannedTags.length}</Badge>
                </div>
                <ChevronDown
                  className={`w-5 h-5 transition-transform ${
                    tagsOpen ? "rotate-180" : ""
                  }`}
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4">
              {scannedTags.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No tags scanned yet
                </div>
              ) : (
                <>
                  <ScrollArea className="h-[300px] pr-4">
                    <div className="space-y-2">
                      {scannedTags.map((tag) => (
                        <div
                          key={tag.id}
                          className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border"
                        >
                          <div className="flex-1">
                            <p className="text-2xl font-mono font-bold">
                              {tag.eid_number}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              {getScanMethodBadge(tag.scan_method)}
                              <span className="text-sm text-muted-foreground">
                                {formatDistanceToNow(new Date(tag.scanned_at), {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>
                          </div>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => handleDeleteClick(tag)}
                            className="ml-4"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  {hasRole('admin') && scannedTags.length > 0 && (
                    <Button
                      variant="destructive"
                      className="w-full mt-4"
                      onClick={handleClearAllClick}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clear All Tags for This Lot
                    </Button>
                  )}
                </>
              )}
            </CollapsibleContent>
          </Collapsible>
        </Card>
      )}

      {/* Delete Single Tag Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tag?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete tag{" "}
              <span className="font-mono font-bold">{tagToDelete?.eid_number}</span>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Clear All Tags Dialog */}
      <AlertDialog open={clearAllDialogOpen} onOpenChange={setClearAllDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear All Tags?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                Are you absolutely sure you want to delete all{" "}
                <span className="font-bold">{scannedTags.length}</span> scanned
                tags for lot <span className="font-bold">{lotNumber}</span>?
              </p>
              <p className="text-destructive font-semibold">
                This action cannot be undone!
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmClearAll}
              className="bg-destructive hover:bg-destructive/90"
            >
              Clear All Tags
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
