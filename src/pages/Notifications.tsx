import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { BuyerNotifications } from "@/components/BuyerNotifications";

export default function Notifications() {
  const { user } = useAuth();
  const [customerId, setCustomerId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email) {
      fetchCustomerId();
    }
  }, [user]);

  const fetchCustomerId = async () => {
    if (!user?.email) return;
    
    const { data } = await supabase
      .from("customers")
      .select("id")
      .eq("email", user.email)
      .maybeSingle();

    if (data) {
      setCustomerId(data.id);
    }
  };

  if (!customerId) {
    return <div className="container mx-auto p-6">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <BuyerNotifications customerId={customerId} />
    </div>
  );
}
