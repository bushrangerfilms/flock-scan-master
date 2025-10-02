import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface LotEntryProps {
  onLotSubmit: (lotNumber: string) => void;
}

export const LotEntry = ({ onLotSubmit }: LotEntryProps) => {
  const [lotNumber, setLotNumber] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lotNumber.trim()) {
      onLotSubmit(lotNumber.trim());
    }
  };

  return (
    <div className="min-h-screen p-6 flex flex-col">
      <div className="mb-8">
        <h1 className="mb-2">EID Tag Scanning</h1>
        <p className="text-muted-foreground text-lg">
          Enter lot number to begin EID scanning for auction day
        </p>
      </div>

      <Card className="p-8 shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-lg border-2 border-border flex items-center justify-center">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
              />
            </svg>
          </div>
          <h2>Enter Lot Number</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="lot-number" className="block text-sm font-medium mb-2">
              Lot Number
            </label>
            <div className="flex gap-3">
              <Input
                id="lot-number"
                type="text"
                placeholder="Enter lot number"
                value={lotNumber}
                onChange={(e) => setLotNumber(e.target.value)}
                className="text-xl h-14 border-2 border-primary focus:ring-2 focus:ring-primary"
              />
              <Button
                type="submit"
                size="lg"
                className="h-14 px-8 text-lg bg-primary hover:bg-primary/90"
              >
                Enter
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
};
