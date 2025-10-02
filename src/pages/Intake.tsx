import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LotCreationForm } from "@/components/intake/LotCreationForm";
import { PhotoOCRProcessor } from "@/components/intake/PhotoOCRProcessor";
import { FileText, Camera } from "lucide-react";

const Intake = () => {
  const [mode, setMode] = useState<"photo" | "manual">("photo");
  const [showOCR, setShowOCR] = useState(false);

  const handleOCRData = (extractedData: any) => {
    setShowOCR(false);
    // This will be handled by the PhotoOCRProcessor component
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Livestock Intake</h1>
          <p className="text-muted-foreground">
            {mode === "photo" 
              ? "Photo capture from dispatch documents" 
              : "Manual livestock intake for auction day"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={mode === "manual" ? "default" : "outline"}
            onClick={() => setMode("manual")}
          >
            <FileText className="mr-2 h-4 w-4" />
            Manual
          </Button>
          <Button
            variant={mode === "photo" ? "default" : "outline"}
            onClick={() => setMode("photo")}
          >
            <Camera className="mr-2 h-4 w-4" />
            Photo
          </Button>
        </div>
      </div>

      {mode === "photo" ? (
        <PhotoOCRProcessor
          onClose={() => setMode("manual")}
          onDataExtracted={handleOCRData}
        />
      ) : (
        <LotCreationForm defaultStockType="SH" />
      )}
    </div>
  );
};

export default Intake;
