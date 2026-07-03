import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, CircularProgress, Box } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme/theme';
import { useAuthStore } from './store/authStore';

// Pages
import Login        from './pages/auth/Login';
import AuthCallback from './pages/auth/AuthCallback';
import Dashboard    from './pages/Dashboard';
import Income       from './pages/Income';
import Expenses     from './pages/Expenses';
import Savings      from './pages/Savings';
import Investments  from './pages/Investments';
import Budget       from './pages/Budget';
import Reports      from './pages/Reports';
import RecurringBills from './pages/RecurringBills';
import Groups       from './pages/groups/Groups';
import GroupDetail  from './pages/groups/GroupDetail';
import EarningsStats from './pages/groups/EarningsStats';

function PrivateRoute({ children }) {
  const { user, loading } = useAuthStore();
  if (loading) return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#080810' }}>
      <CircularProgress sx={{ color: '#7C6DFF' }} />
    </Box>
  );
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { init } = useAuthStore();

  useEffect(() => { init(); }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login"         element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          <Route path="/"              element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/income"        element={<PrivateRoute><Income /></PrivateRoute>} />
          <Route path="/expenses"      element={<PrivateRoute><Expenses /></PrivateRoute>} />
          <Route path="/savings"       element={<PrivateRoute><Savings /></PrivateRoute>} />
          <Route path="/investments"   element={<PrivateRoute><Investments /></PrivateRoute>} />
          <Route path="/budget"        element={<PrivateRoute><Budget /></PrivateRoute>} />
          <Route path="/reports"       element={<PrivateRoute><Reports /></PrivateRoute>} />
          <Route path="/recurring"     element={<PrivateRoute><RecurringBills /></PrivateRoute>} />
          <Route path="/groups"        element={<PrivateRoute><Groups /></PrivateRoute>} />
          <Route path="/groups/:id"    element={<PrivateRoute><GroupDetail /></PrivateRoute>} />
          <Route path="/groups/:id/earnings" element={<PrivateRoute><EarningsStats /></PrivateRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
