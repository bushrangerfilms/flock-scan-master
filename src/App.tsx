import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/AppLayout";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import AuthCallback from "./components/AuthCallback";
import Admin from "./pages/Admin";
import Intake from "./pages/Intake";
import Customers from "./pages/Customers";
import Clerk from "./pages/Clerk";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import ReportHistory from "./pages/ReportHistory";
import HerdTransfers from "./pages/HerdTransfers";
import Notifications from "./pages/Notifications";
import PayStatement from "./pages/PayStatement";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancelled from "./pages/PaymentCancelled";
import BuyerStatements from "./pages/BuyerStatements";
import CustomerRegistration from "./pages/CustomerRegistration";
import CustomerPortal from "./pages/CustomerPortal";
import CustomerSettings from "./pages/CustomerSettings";
import CustomerPortalPreview from "./pages/admin/CustomerPortalPreview";
import AddCustomer from "./pages/admin/AddCustomer";
import StaffManagement from "./pages/StaffManagement";
import SocialMediaMarketing from "./pages/SocialMediaMarketing";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/register" element={<CustomerRegistration />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/intake" element={<Intake />} />
                      <Route path="/customers" element={<Customers />} />
                      <Route path="/clerk" element={<Clerk />} />
                      <Route path="/reports" element={<Reports />} />
                      <Route path="/social-media" element={<SocialMediaMarketing />} />
                      <Route path="/report-history" element={<ReportHistory />} />
                      <Route path="/herd-transfers" element={<HerdTransfers />} />
                      <Route path="/admin" element={<Admin />} />
                      <Route path="/notifications" element={<Notifications />} />
                      <Route path="/pay-statement" element={<PayStatement />} />
                      <Route path="/payment-success" element={<PaymentSuccess />} />
                      <Route path="/payment-cancelled" element={<PaymentCancelled />} />
                      <Route path="/buyer-statements" element={<BuyerStatements />} />
                      <Route path="/customer-portal" element={<CustomerPortal />} />
                      <Route path="/customer-settings" element={<CustomerSettings />} />
                      <Route path="/admin/customer-portal-preview" element={<CustomerPortalPreview />} />
                      <Route path="/admin/add-customer" element={<AddCustomer />} />
                      <Route
                        path="/staff-management"
                        element={
                          <ProtectedRoute requireRole="admin">
                            <StaffManagement />
                          </ProtectedRoute>
                        }
                      />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </AppLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
