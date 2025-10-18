import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Customer {
  id: string;
  business_name: string;
  address_line1: string | null;
  address_line2: string | null;
  customer_type: string;
}

interface CustomerSearchProps {
  customerType: "buyer" | "seller" | "both";
  onSelect: (customerId: string) => void;
  selectedCustomerId: string;
}

export const CustomerSearch = ({
  customerType,
  onSelect,
  selectedCustomerId,
}: CustomerSearchProps) => {
  const [open, setOpen] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, [customerType]);

  const fetchCustomers = async () => {
    try {
      let query = supabase
        .from("customers")
        .select("id, business_name, address_line1, address_line2, customer_type")
        .eq("account_status", "approved");

      if (customerType !== "both") {
        query = query.or(`customer_type.eq.${customerType},customer_type.eq.both`);
      }

      const { data, error } = await query.order("business_name");

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      console.error("Error fetching customers:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  
  const getAddressPreview = (line1: string | null, line2: string | null) => {
    const parts = [line1, line2].filter(Boolean);
    return parts.join(', ') || null;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedCustomer ? (
            <span>
              {selectedCustomer.business_name}
              {getAddressPreview(selectedCustomer.address_line1, selectedCustomer.address_line2) && 
                ` (${getAddressPreview(selectedCustomer.address_line1, selectedCustomer.address_line2)})`}
            </span>
          ) : (
            `Select ${customerType}...`
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput placeholder={`Search ${customerType}s...`} />
          <CommandList>
            <CommandEmpty>
              {isLoading ? "Loading..." : `No ${customerType}s found.`}
            </CommandEmpty>
            <CommandGroup>
              {customers.map((customer) => (
                <CommandItem
                  key={customer.id}
                  value={`${customer.business_name} ${customer.address_line1} ${customer.address_line2}`}
                  onSelect={() => {
                    onSelect(customer.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedCustomerId === customer.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div>
                    <div className="font-medium">{customer.business_name}</div>
                    {getAddressPreview(customer.address_line1, customer.address_line2) && (
                      <div className="text-sm text-muted-foreground">
                        {getAddressPreview(customer.address_line1, customer.address_line2)}
                      </div>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
