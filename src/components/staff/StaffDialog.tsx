import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const staffFormSchema = z.object({
  email: z.string().email("Invalid email address"),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  roles: z.array(z.string())
    .min(1, "Select at least one role"),
});

const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "clerk", label: "Clerk" },
  { value: "scanner_operator", label: "Scanner Operator" },
  { value: "intake_operator", label: "Intake Operator" },
] as const;

type StaffFormValues = z.infer<typeof staffFormSchema>;

interface StaffMember {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  created_at: string;
}

interface StaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  staffMember?: StaffMember | null;
}

export function StaffDialog({ open, onOpenChange, onSuccess, staffMember }: StaffDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = !!staffMember;

  const form = useForm<StaffFormValues>({
    resolver: zodResolver(staffFormSchema),
    defaultValues: {
      email: "",
      fullName: "",
      roles: [],
    },
  });

  useEffect(() => {
    if (staffMember) {
      form.reset({
        email: staffMember.email,
        fullName: staffMember.full_name || "",
        roles: [staffMember.role],
      });
    } else {
      form.reset({
        email: "",
        fullName: "",
        roles: [],
      });
    }
  }, [staffMember, form]);

  const onSubmit = async (values: StaffFormValues) => {
    setIsSubmitting(true);
    try {
      if (isEditMode) {
        // Update existing staff member
        const { error: profileError } = await supabase
          .from("profiles")
          .update({ full_name: values.fullName })
          .eq("id", staffMember.id);

        if (profileError) throw profileError;

        // Update roles - delete old roles and insert new ones
        const { error: deleteError } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", staffMember.id);

        if (deleteError) throw deleteError;

        const roleInserts = values.roles.map(role => ({
          user_id: staffMember.id,
          role: role as "admin" | "clerk" | "scanner_operator" | "intake_operator",
        }));

        const { error: rolesError } = await supabase
          .from("user_roles")
          .insert(roleInserts);

        if (rolesError) throw rolesError;

        toast.success("Staff member updated successfully");
      } else {
        // Create new staff member
        const { data, error } = await supabase.functions.invoke("create-staff-member", {
          body: {
            email: values.email,
            fullName: values.fullName,
            roles: values.roles,
          },
        });

        if (error) throw error;

        toast.success("Staff member created and welcome email sent");
      }
      
      form.reset();
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      console.error("Error saving staff member:", error);
      toast.error(error.message || `Failed to ${isEditMode ? 'update' : 'create'} staff member`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Staff Member' : 'Add Staff Member'}</DialogTitle>
          <DialogDescription>
            {isEditMode ? 'Update staff member details and roles.' : 'Create a new staff account. A welcome email will be sent to them.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="staff@example.com" 
                      {...field} 
                      disabled={isEditMode}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="roles"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel>Roles</FormLabel>
                    <FormDescription>
                      Select one or more roles for this staff member
                    </FormDescription>
                  </div>
                  {ROLES.map((role) => (
                    <FormField
                      key={role.value}
                      control={form.control}
                      name="roles"
                      render={({ field }) => {
                        return (
                          <FormItem
                            key={role.value}
                            className="flex flex-row items-start space-x-3 space-y-0"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(role.value)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, role.value])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value) => value !== role.value
                                        )
                                      );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {role.label}
                            </FormLabel>
                          </FormItem>
                        );
                      }}
                    />
                  ))}
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (isEditMode ? "Updating..." : "Creating...") : (isEditMode ? "Update Staff Member" : "Create Staff Member")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
