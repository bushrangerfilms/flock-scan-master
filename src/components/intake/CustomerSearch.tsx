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
  address: string | null;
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
        .select("id, business_name, address, customer_type")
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
  
  const getAddressPreview = (address: string | null) => {
    if (!address) return null;
    const parts = address.split(',').map(p => p.trim()).filter(Boolean);
    return parts.slice(0, 2).join(', ');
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
              {selectedCustomer.address && ` (${getAddressPreview(selectedCustomer.address)})`}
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
                  value={`${customer.business_name} ${customer.address}`}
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
                    {customer.address && (
                      <div className="text-sm text-muted-foreground">
                        {getAddressPreview(customer.address)}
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
