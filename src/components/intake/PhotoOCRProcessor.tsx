import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Camera, Upload, Loader2, X, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface PhotoOCRProcessorProps {
  onClose: () => void;
  onDataExtracted: (data: any) => void;
}

export const PhotoOCRProcessor = ({ onClose, onDataExtracted }: PhotoOCRProcessorProps) => {
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const handleFileSelect = (file: File) => {
    setPhoto(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      toast.error("Could not access camera");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
            handleFileSelect(file);
            stopCamera();
          }
        }, "image/jpeg");
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      setIsCameraActive(false);
    }
  };

  const processPhoto = async () => {
    console.log("processPhoto called", { hasPhoto: !!photo });
    
    if (!photo) {
      console.error("No photo available");
      toast.error("Please select or capture a photo first");
      return;
    }

    setIsProcessing(true);
    console.log("Starting photo processing...");
    
    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.readAsDataURL(photo);
      reader.onloadend = async () => {
        const base64Image = reader.result as string;
        console.log("Image converted to base64, calling edge function...");

        // Call edge function for dispatch document OCR
        const { data, error } = await supabase.functions.invoke("extract-dispatch-data", {
          body: { imageData: base64Image },
        });

        console.log("Edge function response:", { data, error });

        if (error) {
          console.error("Supabase function error:", error);
          toast.error("Failed to process photo", {
            description: error.message
          });
          setIsProcessing(false);
          return;
        }

        if (data?.error) {
          console.error("OCR error:", data.error);
          toast.error("OCR Failed", {
            description: data.error
          });
          setIsProcessing(false);
          return;
        }

        if (data?.data) {
          console.log("Data extracted successfully:", data.data);
          toast.success("Data extracted successfully!");
          onDataExtracted(data.data);
          onClose();
        } else {
          console.error("No data in response");
          toast.error("Could not extract data from photo");
        }
        
        setIsProcessing(false);
      };
      
      reader.onerror = (error) => {
        console.error("FileReader error:", error);
        toast.error("Failed to read image file");
        setIsProcessing(false);
      };
    } catch (error: any) {
      console.error("Error processing photo:", error);
      toast.error("Failed to process photo", {
        description: error.message,
      });
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Scan Dispatch Document</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {!photoPreview && !isCameraActive && (
            <div className="space-y-4">
              <Button
                type="button"
                onClick={startCamera}
                className="w-full h-16 text-lg"
                size="lg"
              >
                <Camera className="mr-2 h-5 w-5" />
                Take Photo
              </Button>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1"
                  size="sm"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Photo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                  size="sm"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Manual Entry
                </Button>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className="hidden"
          />

          {isCameraActive && (
            <div className="relative">
              <video
                ref={videoRef}
                className="w-full rounded-lg"
                autoPlay
                playsInline
              />
              <div className="flex gap-2 mt-4">
                <Button onClick={capturePhoto} className="flex-1">
                  <Camera className="mr-2 h-4 w-4" />
                  Capture
                </Button>
                <Button variant="outline" onClick={stopCamera}>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {photoPreview && (
            <div className="space-y-4">
              <ScrollArea className="h-[60vh]">
                <div className="pr-4 pb-20">
                  <img
                    src={photoPreview}
                    alt="Document preview"
                    className="w-full rounded-lg border"
                  />
                </div>
              </ScrollArea>
              <div className="flex gap-2">
                <Button
                  onClick={processPhoto}
                  disabled={isProcessing}
                  className="flex-1"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Extract Data"
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setPhoto(null);
                    setPhotoPreview("");
                  }}
                >
                  <X className="mr-2 h-4 w-4" />
                  Retake
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
