import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer, Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Divider, Tooltip, Stack,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import SavingsIcon from '@mui/icons-material/Savings';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AssessmentIcon from '@mui/icons-material/Assessment';
import RepeatIcon from '@mui/icons-material/Repeat';
import GroupsIcon from '@mui/icons-material/Groups';
import LogoutIcon from '@mui/icons-material/Logout';
import { alpha } from '@mui/material/styles';
import { useAuthStore } from '../../store/authStore';
import { tokens } from '../../theme/theme';

const WIDTH = 240;

const NAV = [
  { label: 'Dashboard',  icon: DashboardIcon,             path: '/',           accent: tokens.primary   },
  { label: 'Income',     icon: ArrowUpwardIcon,           path: '/income',     accent: tokens.secondary },
  { label: 'Expenses',   icon: ArrowDownwardIcon,         path: '/expenses',   accent: tokens.expense   },
  { label: 'Savings',    icon: SavingsIcon,               path: '/savings',    accent: tokens.savings   },
  { label: 'Investments',icon: ShowChartIcon,             path: '/investments',accent: tokens.invest    },
  { label: 'Budget',     icon: AccountBalanceWalletIcon,  path: '/budget',     accent: '#A78BFA'        },
  { label: 'Reports',    icon: AssessmentIcon,            path: '/reports',    accent: '#34D399'        },
  { label: 'Recurring',  icon: RepeatIcon,                path: '/recurring',  accent: '#60A5FA'        },
  { label: 'Groups',     icon: GroupsIcon,                path: '/groups',     accent: '#F472B6'        },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const location  = useLocation();
  const navigate  = useNavigate();
  const { profile, signOut } = useAuthStore();

  const handleNav = (path) => { navigate(path); onClose?.(); };

  const content = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <Box sx={{ p: 3, pb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{
            width: 36, height: 36, borderRadius: '10px',
            background: `linear-gradient(135deg, ${tokens.primary}, #9B5DFF)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 4px 16px ${alpha(tokens.primary, 0.5)}`,
          }}>
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: 18, fontFamily: '"Plus Jakarta Sans"' }}>F</Typography>
          </Box>
          <Typography sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 800, fontSize: 20, color: 'text.primary' }}>
            StillBroke
          </Typography>
        </Stack>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', mx: 2 }} />

      {/* Nav */}
      <List sx={{ flex: 1, py: 1.5 }}>
        {NAV.map(({ label, icon: Icon, path, accent }) => {
          const active = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
          return (
            <ListItem key={path} disablePadding>
              <ListItemButton
                selected={active}
                onClick={() => handleNav(path)}
                sx={{
                  mx: 1, borderRadius: 2, mb: 0.25,
                  '&.Mui-selected': {
                    background: alpha(accent, 0.12),
                    '& .MuiListItemIcon-root': { color: accent },
                    '& .MuiListItemText-primary': { color: accent, fontWeight: 700 },
                  },
                  '&:hover:not(.Mui-selected)': { background: 'rgba(255,255,255,0.04)' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 38, color: active ? accent : tokens.textMuted }}>
                  <Icon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{
                    fontSize: 13.5, fontWeight: active ? 700 : 500,
                    fontFamily: '"Plus Jakarta Sans"',
                  }}
                />
                {active && (
                  <Box sx={{ width: 3, height: 20, borderRadius: 2, background: accent, ml: 1 }} />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', mx: 2 }} />

      {/* User */}
      <Box sx={{ p: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Avatar
            src={profile?.avatar_url}
            sx={{ width: 36, height: 36, background: `linear-gradient(135deg, ${tokens.primary}, #9B5DFF)`, fontSize: 14 }}
          >
            {profile?.full_name?.[0] || '?'}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} noWrap sx={{ fontFamily: '"Plus Jakarta Sans"' }}>
              {profile?.full_name || 'User'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
              {profile?.email}
            </Typography>
          </Box>
          <Tooltip title="Sign out">
            <LogoutIcon
              fontSize="small"
              sx={{ color: tokens.textMuted, cursor: 'pointer', '&:hover': { color: tokens.expense } }}
              onClick={signOut}
            />
          </Tooltip>
        </Stack>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Desktop */}
      <Drawer variant="permanent" sx={{
        display: { xs: 'none', md: 'block' },
        '& .MuiDrawer-paper': { width: WIDTH, boxSizing: 'border-box' },
      }}>
        {content}
      </Drawer>

      {/* Mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: WIDTH },
        }}
      >
        {content}
      </Drawer>
    </>
  );
}
