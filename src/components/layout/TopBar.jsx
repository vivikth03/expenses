import { AppBar, Toolbar, Typography, IconButton, Stack, Chip, Box } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import { useAuthStore } from '../../store/authStore';
import { tokens } from '../../theme/theme';

const SIDEBAR_W = 240;

export default function TopBar({ title, subtitle, onMenuClick, action }) {
  const { profile } = useAuthStore();
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        ml: { md: `${SIDEBAR_W}px` },
        width: { md: `calc(100% - ${SIDEBAR_W}px)` },
        background: 'rgba(8,8,16,0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <IconButton sx={{ display: { md: 'none' }, color: 'text.secondary' }} onClick={onMenuClick}>
          <MenuIcon />
        </IconButton>

        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 700, fontSize: { xs: 16, md: 20 }, lineHeight: 1.2 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {subtitle || `${greeting}, ${profile?.full_name?.split(' ')[0] || 'there'}`}
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          {action}
          <IconButton sx={{ color: 'text.secondary' }}>
            <NotificationsNoneIcon />
          </IconButton>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
