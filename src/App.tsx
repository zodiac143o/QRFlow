import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/lib/auth';
import { ThemeProvider } from '@/lib/theme';
import { ToastProvider } from '@/lib/toast';
import { DashboardLayout } from '@/components/dashboard-layout';
import { FullPageLoader } from '@/components/ui';
import { LandingPage } from '@/pages/landing';
import { LoginPage } from '@/pages/login';
import { RegisterPage } from '@/pages/register';
import { ForgotPasswordPage } from '@/pages/forgot-password';
import { ResetPasswordPage } from '@/pages/reset-password';
import { DashboardPage } from '@/pages/dashboard';
import { MyCodesPage } from '@/pages/my-codes';
import { QrEditorPage } from '@/pages/qr-editor';
import { AnalyticsPage } from '@/pages/analytics';
import { SettingsPage } from '@/pages/settings';
import { PricingPage } from '@/pages/pricing';
import { HelpPage } from '@/pages/help';
import { RoutingPage, BuilderPage, TemplatesPage, BillingPage, AdminPage } from '@/pages/placeholders';
import { InAppRedirectPage } from '@/pages/in-app-redirect';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/r/:slug" element={<InAppRedirectPage />} />
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="codes" element={<MyCodesPage />} />
                <Route path="qr/new" element={<QrEditorPage mode="create" />} />
                <Route path="qr/:id" element={<QrEditorPage mode="edit" />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="routing" element={<RoutingPage />} />
                <Route path="builder" element={<BuilderPage />} />
                <Route path="templates" element={<TemplatesPage />} />
                <Route path="billing" element={<BillingPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="admin" element={<AdminPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
