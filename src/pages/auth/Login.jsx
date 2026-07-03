import { useState } from 'react';
import {
  Box, Button, TextField, Typography, Divider, Alert, Stack, Tab, Tabs, CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import GoogleIcon from '@mui/icons-material/Google';
import { useAuthStore } from '../../store/authStore';
import { alpha } from '@mui/material/styles';
import { tokens } from '../../theme/theme';

export default function Login() {
  const { signIn, signUp, signInWithGoogle } = useAuthStore();
  const [tab,   setTab]   = useState(0); // 0 = login, 1 = signup
  const [email, setEmail] = useState('');
  const [pass,  setPass]  = useState('');
  const [name,  setName]  = useState('');
  const [error, setError] = useState('');
  const [busy,  setBusy]  = useState(false);

  const submit = async () => {
    if (!email || !pass) return setError('Please fill in all fields.');
    setBusy(true); setError('');
    try {
      if (tab === 0) await signIn(email, pass);
      else           await signUp(email, pass, name);
    } catch (e) {
      setError(e.message || 'Authentication failed. Please try again.');
    } finally { setBusy(false); }
  };

  const google = async () => {
    setBusy(true); setError('');
    try { await signInWithGoogle(); }
    catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: tokens.bg,
      backgroundImage: `radial-gradient(ellipse 70% 50% at 50% -20%, ${alpha(tokens.primary, 0.18)}, transparent)`,
      p: 2,
    }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: '100%', maxWidth: 440 }}
      >
        {/* Logo */}
        <Stack alignItems="center" spacing={1} sx={{ mb: 4 }}>
          <Box sx={{
            width: 52, height: 52, borderRadius: '16px',
            background: `linear-gradient(135deg, ${tokens.primary}, #9B5DFF)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 8px 32px ${alpha(tokens.primary, 0.5)}`,
          }}>
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: 26, fontFamily: '"Plus Jakarta Sans"' }}>F</Typography>
          </Box>
          <Typography sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 800, fontSize: 28, color: 'text.primary' }}>
            StillBroke
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
            Your personal finance OS
          </Typography>
        </Stack>

        {/* Card */}
        <Box sx={{
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '24px',
          p: { xs: 3, sm: 4 },
        }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}
            TabIndicatorProps={{ style: { background: tokens.primary } }}>
            <Tab label="Sign In" sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 600, textTransform: 'none' }} />
            <Tab label="Create Account" sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 600, textTransform: 'none' }} />
          </Tabs>

          <Stack spacing={2}>
            {tab === 1 && (
              <TextField label="Full Name" value={name} onChange={e => setName(e.target.value)}
                fullWidth autoComplete="name" />
            )}
            <TextField label="Email" type="email" value={email}
              onChange={e => setEmail(e.target.value)} fullWidth autoComplete="email" />
            <TextField label="Password" type="password" value={pass}
              onChange={e => setPass(e.target.value)} fullWidth
              onKeyDown={e => e.key === 'Enter' && submit()} autoComplete={tab === 0 ? 'current-password' : 'new-password'} />

            {error && <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>}

            <Button
              variant="contained" onClick={submit} disabled={busy} fullWidth
              sx={{ py: 1.4, fontSize: 15 }}
            >
              {busy ? <CircularProgress size={20} color="inherit" /> : tab === 0 ? 'Sign In' : 'Create Account'}
            </Button>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', px: 1 }}>or</Typography>
            </Divider>

            <Button
              variant="outlined" startIcon={<GoogleIcon />} onClick={google} disabled={busy} fullWidth
              sx={{
                py: 1.3, borderColor: 'rgba(255,255,255,0.12)', color: 'text.primary',
                '&:hover': { borderColor: alpha(tokens.primary, 0.5), background: alpha(tokens.primary, 0.06) },
              }}
            >
              Continue with Google
            </Button>
          </Stack>
        </Box>

        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 3, color: 'text.secondary' }}>
          By signing in you agree to keep your finances tidy.
        </Typography>
      </motion.div>
    </Box>
  );
}
