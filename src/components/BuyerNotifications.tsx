import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, CreditCard, Gavel } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Notification {
  id: string;
  title: string;
  message: string;
  status: string;
  response: string | null;
  created_at: string;
  lot_id: string;
  auction_id: string;
}

interface BuyerNotificationsProps {
  customerId: string;
}

export const BuyerNotifications = ({ customerId }: BuyerNotificationsProps) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
    
    // Subscribe to new notifications
    const channel = supabase
      .channel('buyer_notifications')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'buyer_notifications'
        },
        (payload) => {
          console.log('Notification update:', payload);
          if (payload.eventType === 'INSERT') {
            setNotifications(prev => [payload.new as Notification, ...prev]);
            
            toast({
              title: (payload.new as Notification).title,
              description: (payload.new as Notification).message,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('buyer_notifications')
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setNotifications(data || []);
    } catch (error: any) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePayNow = async (notification: Notification) => {
    navigate(`/pay-statement?notification=${notification.id}&action=pay`);
  };

  const handleKeepBidding = async (notificationId: string) => {
    try {
      await supabase
        .from('buyer_notifications')
        .update({ 
          response: 'keep_bidding',
          responded_at: new Date().toISOString(),
          status: 'read'
        })
        .eq('id', notificationId);

      toast({
        title: "Good luck!",
        description: "Continue bidding. You can pay for your lots anytime.",
      });

      fetchNotifications();
    } catch (error: any) {
      console.error('Error updating notification:', error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await supabase
        .from('buyer_notifications')
        .update({ 
          status: 'read',
          read_at: new Date().toISOString()
        })
        .eq('id', notificationId);

      fetchNotifications();
    } catch (error: any) {
      console.error('Error marking as read:', error);
    }
  };

  if (loading) {
    return <div>Loading notifications...</div>;
  }

  const unreadNotifications = notifications.filter(n => n.status !== 'read' && !n.response);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Bell className="h-5 w-5" />
        <h2 className="text-xl font-semibold">Notifications</h2>
        {unreadNotifications.length > 0 && (
          <Badge variant="destructive">{unreadNotifications.length}</Badge>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center">No notifications yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <Card 
              key={notification.id}
              className={notification.status === 'read' ? 'opacity-60' : ''}
            >
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>{notification.title}</span>
                  {notification.response && (
                    <Badge variant={notification.response === 'pay_now' ? 'default' : 'secondary'}>
                      {notification.response === 'pay_now' ? 'Paid' : 'Keep Bidding'}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">{notification.message}</p>
                
                {!notification.response && notification.status !== 'read' && (
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handlePayNow(notification)}
                      className="flex-1"
                    >
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay and Release Lots Now
                    </Button>
                    <Button 
                      onClick={() => handleKeepBidding(notification.id)}
                      variant="secondary"
                      className="flex-1"
                    >
                      <Gavel className="mr-2 h-4 w-4" />
                      Keep Bidding
                    </Button>
                  </div>
                )}

                {notification.status === 'sent' && !notification.response && (
                  <Button 
                    onClick={() => markAsRead(notification.id)}
                    variant="ghost"
                    size="sm"
                  >
                    Mark as Read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
