import { Box, Typography, Stack } from '@mui/material';
import { alpha } from '@mui/material/styles';
import GlassCard from './GlassCard';
import AnimatedCounter from './AnimatedCounter';

export default function StatCard({ label, value, icon: Icon, accent, sub, delay = 0, prefix = '₹' }) {
  return (
    <GlassCard accent={accent} delay={delay} sx={{ p: 3 }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {label}
          </Typography>
          <AnimatedCounter value={value} prefix={prefix} sx={{ mt: 0.5, color: accent || 'text.primary', fontSize: { xs: '1.4rem', md: '1.8rem' } }} />
          {sub && (
            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
              {sub}
            </Typography>
          )}
        </Box>
        {Icon && (
          <Box sx={{
            width: 48, height: 48, borderRadius: '14px', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            background: alpha(accent || '#7C6DFF', 0.15),
          }}>
            <Icon sx={{ color: accent || '#7C6DFF', fontSize: 24 }} />
          </Box>
        )}
      </Stack>
    </GlassCard>
  );
}
