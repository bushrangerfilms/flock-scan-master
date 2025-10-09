import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Camera, X } from "lucide-react";
import { toast } from "sonner";
import { useCamera } from "@/hooks/useCamera";

interface CameraViewProps {
  onCapture: (imageData: string) => void;
  onClose: () => void;
}

export const CameraView = ({ onCapture, onClose }: CameraViewProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isReady, setIsReady] = useState(false);
  const { takePicture, isNative } = useCamera();

  useEffect(() => {
    // Only start web camera if not native
    if (!isNative) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isNative]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsReady(true);
      }
    } catch (error) {
      console.error('Camera access error:', error);
      toast.error("Camera Access Denied", {
        description: "Please allow camera access to scan tags.",
      });
      onClose();
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = async () => {
    // Use native camera if on mobile
    if (isNative) {
      const imageData = await takePicture();
      if (imageData) {
        onCapture(imageData);
        onClose();
      }
      return;
    }

    // Web camera capture
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL('image/jpeg', 0.9);

    stopCamera();
    onCapture(imageData);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-background/90 to-transparent">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white drop-shadow-lg">Scan EID Tag</h2>
          <Button
            onClick={handleClose}
            size="lg"
            variant="ghost"
            className="h-12 w-12 rounded-full bg-background/50 hover:bg-background/70"
          >
            <X className="w-6 h-6" />
          </Button>
        </div>
      </div>

      {/* Camera Feed */}
      <div className="flex-1 relative overflow-hidden bg-black">
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          playsInline
          autoPlay
        />
        
        {/* Centering Guide - Rectangle frame for tag */}
        {isReady && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-[80%] max-w-md aspect-[3/2]">
              {/* Semi-transparent overlay outside the frame */}
              <div className="absolute inset-0 -m-[200%] border-[200%] border-background/60 pointer-events-none" />
              
              {/* Frame corners */}
              <div className="absolute inset-0 border-4 border-primary rounded-lg">
                {/* Top-left corner */}
                <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                {/* Top-right corner */}
                <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                {/* Bottom-left corner */}
                <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                {/* Bottom-right corner */}
                <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />
              </div>
              
              {/* Instruction text */}
              <div className="absolute -bottom-16 left-0 right-0 text-center">
                <p className="text-white text-xl font-semibold drop-shadow-lg">
                  Center the tag within the frame
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-background/90 to-transparent">
        <div className="flex justify-center">
          <Button
            onClick={capturePhoto}
            disabled={!isReady}
            size="lg"
            className="h-20 w-20 rounded-full bg-primary hover:bg-primary/90 shadow-lg"
          >
            <Camera className="w-10 h-10" />
          </Button>
        </div>
      </div>

      {/* Hidden canvas for image capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
