import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Camera, Upload, Loader2, Plus } from "lucide-react";
import { CustomerSearch } from "./CustomerSearch";
import { StockTypeSelect } from "./StockTypeSelect";
import { PhotoOCRProcessor } from "./PhotoOCRProcessor";

interface LotFormData {
  lot_number: string;
  dispatch_number: string;
  herd_number: string;
  seller_id: string;
  stock_type_code: string;
  average_weight: string;
  total_count: string;
  blue_card_tag_number?: string;
}

interface LotCreationFormProps {
  defaultStockType?: string;
  initialData?: any;
  onClearData?: () => void;
}

export const LotCreationForm = ({ 
  defaultStockType = "SH", 
  initialData = null,
  onClearData 
}: LotCreationFormProps) => {
  const [formData, setFormData] = useState<LotFormData>({
    lot_number: initialData?.lot_number || "",
    dispatch_number: initialData?.dispatch_number || initialData?.dispatch_docket_serial || "",
    herd_number: initialData?.herd_number || "",
    seller_id: initialData?.seller_id || "",
    stock_type_code: initialData?.stock_type_code || defaultStockType,
    average_weight: initialData?.average_weight || "",
    total_count: initialData?.total_count || "",
    blue_card_tag_number: initialData?.blue_card_tag_number || "",
  });

  // Auto-match customer based on herd number
  useEffect(() => {
    const autoMatchCustomer = async () => {
      if (initialData?.herd_number) {
        try {
          const { data: matchedCustomers, error } = await supabase
            .from("customers")
            .select("id, business_name, herd_number, flock_number")
            .eq("account_status", "approved")
            .or(`herd_number.eq.${initialData.herd_number},flock_number.eq.${initialData.herd_number}`);

          if (error) throw error;

          if (matchedCustomers && matchedCustomers.length > 0) {
            const matchedCustomer = matchedCustomers[0];
            
            // Check if seller name matches
            const extractedName = initialData.seller_name?.trim().toLowerCase();
            const dbName = matchedCustomer.business_name?.trim().toLowerCase();
            
            if (extractedName && dbName && extractedName !== dbName) {
              toast.error("Name mismatch detected!", {
                description: `Extracted: "${initialData.seller_name}" vs Database: "${matchedCustomer.business_name}"`,
                duration: 8000,
              });
            }

            // Auto-select the matched customer
            setFormData({
              lot_number: initialData.lot_number || "",
              dispatch_number: initialData.dispatch_number || initialData.dispatch_docket_serial || "",
              herd_number: initialData.herd_number || "",
              seller_id: matchedCustomer.id,
              stock_type_code: initialData.stock_type_code || defaultStockType,
              average_weight: initialData.average_weight || "",
              total_count: initialData.total_count || "",
              blue_card_tag_number: initialData.blue_card_tag_number || "",
            });

            toast.success("Customer auto-matched by herd number", {
              description: `Selected: ${matchedCustomer.business_name}`,
            });
          } else {
            // No match found, just pre-fill other fields
            setFormData({
              lot_number: initialData.lot_number || "",
              dispatch_number: initialData.dispatch_number || initialData.dispatch_docket_serial || "",
              herd_number: initialData.herd_number || "",
              seller_id: "",
              stock_type_code: initialData.stock_type_code || defaultStockType,
              average_weight: initialData.average_weight || "",
              total_count: initialData.total_count || "",
              blue_card_tag_number: initialData.blue_card_tag_number || "",
            });

            toast.warning("No customer match found", {
              description: `Herd number: ${initialData.herd_number}`,
            });
          }
        } catch (error) {
          console.error("Error matching customer:", error);
          toast.error("Failed to auto-match customer");
        }
      } else if (initialData) {
        // No herd number, just pre-fill available data
        setFormData({
          lot_number: initialData.lot_number || "",
          dispatch_number: initialData.dispatch_number || initialData.dispatch_docket_serial || "",
          herd_number: initialData.herd_number || "",
          seller_id: initialData.seller_id || "",
          stock_type_code: initialData.stock_type_code || defaultStockType,
          average_weight: initialData.average_weight || "",
          total_count: initialData.total_count || "",
          blue_card_tag_number: initialData.blue_card_tag_number || "",
        });
        
        toast.success("Form pre-filled from photo", {
          description: "Please review and correct any extraction errors"
        });
      }
    };

    autoMatchCustomer();
  }, [initialData, defaultStockType]);
  const [dispatchPhoto, setDispatchPhoto] = useState<File | null>(null);
  const [blueCardPhoto, setBlueCardPhoto] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOCR, setShowOCR] = useState(false);
  const dispatchFileInputRef = useRef<HTMLInputElement>(null);
  const blueCardFileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (field: keyof LotFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleOCRData = (extractedData: any) => {
    setFormData((prev) => ({
      ...prev,
      lot_number: extractedData.lot_number || prev.lot_number,
      dispatch_number: extractedData.dispatch_number || extractedData.dispatch_docket_serial || prev.dispatch_number,
      total_count: extractedData.total_count || prev.total_count,
      average_weight: extractedData.average_weight || prev.average_weight,
      blue_card_tag_number: extractedData.tag_number || prev.blue_card_tag_number,
    }));
    setShowOCR(false);
    toast.success("Data extracted from photo");
  };

  const uploadPhoto = async (file: File, path: string): Promise<string | null> => {
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${path}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("dispatch-photos")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("dispatch-photos")
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error("Error uploading photo:", error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!formData.lot_number || !formData.seller_id || !formData.stock_type_code || !formData.total_count) {
        toast.error("Please fill in all required fields");
        return;
      }

      // Validate herd_number matches first 5 digits of dispatch_number
      if (formData.dispatch_number && formData.herd_number) {
        const expectedHerdNumber = formData.dispatch_number.substring(0, 5);
        if (formData.herd_number !== expectedHerdNumber) {
          toast.error("Herd number validation failed", {
            description: `Herd number (${formData.herd_number}) must match first 5 digits of dispatch number (${expectedHerdNumber})`,
            duration: 5000,
          });
          return;
        }
      }

      // Get current active auction
      const { data: currentAuctions, error: auctionError } = await supabase
        .from("auctions")
        .select("id")
        .eq("status", "in_progress")
        .order("created_at", { ascending: false });

      if (auctionError) throw auctionError;

      if (!currentAuctions || currentAuctions.length === 0) {
        toast.error("No active auction found", {
          description: "Please create an auction before adding lots",
        });
        return;
      }

      // Use the most recent auction if multiple exist
      const currentAuction = currentAuctions[0];
      
      if (currentAuctions.length > 1) {
        toast.warning("Multiple active auctions found", {
          description: "Using the most recent auction. Please close older auctions.",
        });
      }

      // Upload photos if present
      let dispatchPhotoUrl = null;
      let blueCardPhotoUrl = null;

      if (dispatchPhoto) {
        dispatchPhotoUrl = await uploadPhoto(dispatchPhoto, "dispatch");
      }

      if (blueCardPhoto) {
        blueCardPhotoUrl = await uploadPhoto(blueCardPhoto, "blue-cards");
      }

      // Get seller name for the required field
      const { data: sellerData } = await supabase
        .from("customers")
        .select("business_name")
        .eq("id", formData.seller_id)
        .single();

      // Insert lot into database with auction_id
      const { error } = await supabase.from("auction_lots").insert({
        auction_id: currentAuction.id,
        lot_number: formData.lot_number,
        dispatch_number: formData.dispatch_number,
        herd_number: formData.herd_number,
        dispatch_docket_photo_url: dispatchPhotoUrl,
        seller_id: formData.seller_id,
        seller_name: sellerData?.business_name || "",
        stock_type_code: formData.stock_type_code,
        stock_type: formData.stock_type_code,
        average_weight: formData.average_weight,
        total_count: parseInt(formData.total_count),
        blue_card_tag_number: formData.blue_card_tag_number,
        blue_card_photo_url: blueCardPhotoUrl,
        sale_status: "pending",
      });

      if (error) throw error;

      toast.success("Lot created successfully", {
        description: `Lot ${formData.lot_number} has been added`,
      });

      // Reset form
      setFormData({
        lot_number: "",
        dispatch_number: "",
        herd_number: "",
        seller_id: "",
        stock_type_code: defaultStockType,
        average_weight: "",
        total_count: "",
        blue_card_tag_number: "",
      });
      setDispatchPhoto(null);
      setBlueCardPhoto(null);
      onClearData?.();
    } catch (error: any) {
      console.error("Error creating lot:", error);
      toast.error("Failed to create lot", {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Create New Lot</CardTitle>
          <CardDescription>
            Enter lot details manually or scan dispatch documents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Photo Capture Section */}
            <div className="space-y-4">
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowOCR(true)}
                  className="flex-1"
                >
                  <Camera className="mr-2 h-4 w-4" />
                  Scan Dispatch Document
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Dispatch Photo */}
                <div className="space-y-2">
                  <Label>Dispatch Docket Photo</Label>
                  <div className="flex gap-2">
                    <Input
                      type="file"
                      ref={dispatchFileInputRef}
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => setDispatchPhoto(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => dispatchFileInputRef.current?.click()}
                      className="flex-1"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      {dispatchPhoto ? "Change Photo" : "Upload Photo"}
                    </Button>
                  </div>
                  {dispatchPhoto && (
                    <p className="text-sm text-muted-foreground">{dispatchPhoto.name}</p>
                  )}
                </div>

                {/* Blue Card Photo */}
                <div className="space-y-2">
                  <Label>Blue Card Photo (Cattle Only)</Label>
                  <div className="flex gap-2">
                    <Input
                      type="file"
                      ref={blueCardFileInputRef}
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => setBlueCardPhoto(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => blueCardFileInputRef.current?.click()}
                      className="flex-1"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      {blueCardPhoto ? "Change Photo" : "Upload Photo"}
                    </Button>
                  </div>
                  {blueCardPhoto && (
                    <p className="text-sm text-muted-foreground">{blueCardPhoto.name}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Lot Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lot_number">Lot Number *</Label>
                <Input
                  id="lot_number"
                  value={formData.lot_number}
                  onChange={(e) => handleInputChange("lot_number", e.target.value)}
                  placeholder="L001"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dispatch_number">Dispatch Number</Label>
                <Input
                  id="dispatch_number"
                  value={formData.dispatch_number}
                  onChange={(e) => handleInputChange("dispatch_number", e.target.value)}
                  placeholder="ABC123456"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="herd_number">Herd/Flock Number</Label>
                <Input
                  id="herd_number"
                  value={formData.herd_number}
                  onChange={(e) => handleInputChange("herd_number", e.target.value)}
                  placeholder="First 5 digits (e.g., 72166)"
                />
              </div>

              <div className="space-y-2">
                <Label>Stock Type *</Label>
                <StockTypeSelect
                  value={formData.stock_type_code}
                  onValueChange={(value) => handleInputChange("stock_type_code", value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="total_count">Total Count *</Label>
                <Input
                  id="total_count"
                  type="number"
                  value={formData.total_count}
                  onChange={(e) => handleInputChange("total_count", e.target.value)}
                  placeholder="10"
                  required
                  min="1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="average_weight">Average Weight (kg)</Label>
                <Input
                  id="average_weight"
                  value={formData.average_weight}
                  onChange={(e) => handleInputChange("average_weight", e.target.value)}
                  placeholder="350"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="blue_card_tag">Blue Card Tag Number</Label>
                <Input
                  id="blue_card_tag"
                  value={formData.blue_card_tag_number}
                  onChange={(e) => handleInputChange("blue_card_tag_number", e.target.value)}
                  placeholder="IE123456789012"
                />
              </div>
            </div>

            {/* Seller Selection */}
            <div className="space-y-2">
              <Label>Seller *</Label>
              <CustomerSearch
                customerType="seller"
                onSelect={(customerId) => handleInputChange("seller_id", customerId)}
                selectedCustomerId={formData.seller_id}
              />
            </div>

            {/* Submit Button */}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Lot...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Lot
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* OCR Photo Processor */}
      {showOCR && (
        <PhotoOCRProcessor
          onClose={() => setShowOCR(false)}
          onDataExtracted={handleOCRData}
        />
      )}
    </>
  );
};
