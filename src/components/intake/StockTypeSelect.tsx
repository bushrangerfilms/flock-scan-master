import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StockType {
  stock_type_code: string;
  stock_type_name: string;
}

interface StockTypeSelectProps {
  value: string;
  onValueChange: (value: string) => void;
}

export const StockTypeSelect = ({ value, onValueChange }: StockTypeSelectProps) => {
  const [stockTypes, setStockTypes] = useState<StockType[]>([]);

  useEffect(() => {
    fetchStockTypes();
  }, []);

  const fetchStockTypes = async () => {
    try {
      const { data, error } = await supabase
        .from("commission_rates")
        .select("stock_type_code, stock_type_name")
        .order("stock_type_name");

      if (error) throw error;
      setStockTypes(data || []);
    } catch (error) {
      console.error("Error fetching stock types:", error);
    }
  };

  return (
    <Select value={value} onValueChange={onValueChange} defaultValue={value}>
      <SelectTrigger>
        <SelectValue placeholder="Select sheep type" />
      </SelectTrigger>
      <SelectContent>
        {stockTypes.map((type) => (
          <SelectItem key={type.stock_type_code} value={type.stock_type_code}>
            {type.stock_type_code} - {type.stock_type_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
