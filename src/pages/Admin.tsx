import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { UserPlus, Search, LogOut } from "lucide-react";

type AppRole = "admin" | "scanner_operator" | "clerk" | "intake_operator";

interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole | null;
}

export default function Admin() {
  const { user, signOut } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("*");

      if (profilesError) throw profilesError;

      const { data: rolesData, error: rolesError } = await supabase
        .from("user_roles")
        .select("*");

      if (rolesError) throw rolesError;

      const usersWithRoles = profilesData.map((profile) => {
        const userRole = rolesData.find((role) => role.user_id === profile.id);
        return {
          ...profile,
          role: userRole?.role || null,
        };
      });

      setUsers(usersWithRoles);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Error loading users");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingUser(true);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: newUserEmail,
        options: {
          emailRedirectTo: 'flockscan://auth/callback',
          shouldCreateUser: true,
          data: {
            full_name: newUserEmail.split("@")[0],
          },
        },
      });

      if (error) throw error;

      toast.success("User Added", {
        description: `Magic link sent to ${newUserEmail}`,
      });
      
      setNewUserEmail("");
      setDialogOpen(false);
      
      // Refresh users list after a delay
      setTimeout(fetchUsers, 2000);
    } catch (error: any) {
      toast.error("Error", {
        description: error.message || "Could not add user.",
      });
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: AppRole) => {
    // Prevent removing own admin role
    if (userId === user?.id && newRole !== "admin") {
      toast.error("Cannot change your own admin role");
      return;
    }

    try {
      // Check if user already has a role
      const { data: existingRole } = await supabase
        .from("user_roles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (existingRole) {
        // Update existing role
        const { error } = await supabase
          .from("user_roles")
          .update({ role: newRole })
          .eq("user_id", userId);

        if (error) throw error;
      } else {
        // Insert new role
        const { error } = await supabase
          .from("user_roles")
          .insert({ user_id: userId, role: newRole });

        if (error) throw error;
      }

      toast.success("Role Updated");
      fetchUsers();
    } catch (error: any) {
      toast.error("Error", {
        description: error.message || "Could not update role.",
      });
    }
  };

  const getRoleBadgeVariant = (role: AppRole | null) => {
    if (!role) return "outline";
    const variants: Record<AppRole, "default" | "secondary" | "destructive" | "outline"> = {
      admin: "destructive",
      scanner_operator: "default",
      clerk: "secondary",
      intake_operator: "outline",
    };
    return variants[role];
  };

  const filteredUsers = users.filter((u) =>
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">User Management</h1>
            <p className="text-muted-foreground">Manage user accounts and roles</p>
          </div>
          <Button variant="outline" onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <CardTitle>Users</CardTitle>
                <CardDescription>
                  Total: {users.length} registered users
                </CardDescription>
              </div>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add New User
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New User</DialogTitle>
                    <DialogDescription>
                      Enter the email address. A magic link will be sent.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddUser} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-email">Email Address</Label>
                      <Input
                        id="new-email"
                        type="email"
                        placeholder="user@example.com"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={isAddingUser}>
                      {isAddingUser ? "Sending..." : "Send Invitation"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-4">
              {filteredUsers.map((userProfile) => (
                <div
                  key={userProfile.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg gap-4"
                >
                  <div className="flex-1">
                    <p className="font-medium">{userProfile.email}</p>
                    {userProfile.full_name && (
                      <p className="text-sm text-muted-foreground">
                        {userProfile.full_name}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    {userProfile.role && (
                      <Badge variant={getRoleBadgeVariant(userProfile.role)}>
                        {userProfile.role.replace("_", " ")}
                      </Badge>
                    )}
                    <Select
                      value={userProfile.role || ""}
                      onValueChange={(value) =>
                        handleRoleChange(userProfile.id, value as AppRole)
                      }
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Assign role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="scanner_operator">Scanner Operator</SelectItem>
                        <SelectItem value="clerk">Clerk</SelectItem>
                        <SelectItem value="intake_operator">Intake Operator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
