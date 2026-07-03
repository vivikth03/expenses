import { createTheme, alpha } from '@mui/material/styles';

// ── Design Tokens ──────────────────────────────────────────
export const tokens = {
  bg:        '#080810',
  surface:   '#10101e',
  surfaceAlt:'#16162a',
  glass:     'rgba(255,255,255,0.04)',
  glassBorder:'rgba(255,255,255,0.08)',
  primary:   '#7C6DFF',   // electric violet
  secondary: '#00D4AA',   // teal-green  (income)
  expense:   '#FF4D6D',   // rose-red
  savings:   '#60EFFF',   // sky-cyan
  invest:    '#FFB340',   // warm amber
  text:      '#E8E8F0',
  textMuted: '#8888AA',
  success:   '#00D4AA',
  warning:   '#FFB340',
  error:     '#FF4D6D',
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary:    { main: tokens.primary,   contrastText: '#fff' },
    secondary:  { main: tokens.secondary, contrastText: '#000' },
    success:    { main: tokens.success },
    warning:    { main: tokens.warning },
    error:      { main: tokens.error },
    background: { default: tokens.bg, paper: tokens.surface },
    text:       { primary: tokens.text, secondary: tokens.textMuted },
    divider:    tokens.glassBorder,
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
    h1: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800 },
    h2: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 },
    h6: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 },
    mono: { fontFamily: '"JetBrains Mono", monospace' },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*':  { boxSizing: 'border-box', margin: 0, padding: 0 },
        body: {
          background: tokens.bg,
          color: tokens.text,
          scrollbarWidth: 'thin',
          scrollbarColor: `${tokens.glassBorder} transparent`,
        },
        '::-webkit-scrollbar':       { width: 6 },
        '::-webkit-scrollbar-track': { background: 'transparent' },
        '::-webkit-scrollbar-thumb': { background: tokens.glassBorder, borderRadius: 3 },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          background: tokens.surface,
          border: `1px solid ${tokens.glassBorder}`,
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          background: tokens.glass,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: `1px solid ${tokens.glassBorder}`,
          borderRadius: 20,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          fontFamily: '"Plus Jakarta Sans", sans-serif',
        },
        contained: {
          background: `linear-gradient(135deg, ${tokens.primary}, #9B5DFF)`,
          boxShadow: `0 4px 20px ${alpha(tokens.primary, 0.35)}`,
          '&:hover': { boxShadow: `0 6px 28px ${alpha(tokens.primary, 0.5)}` },
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            background: alpha('#fff', 0.03),
            '& fieldset': { borderColor: tokens.glassBorder },
            '&:hover fieldset': { borderColor: alpha(tokens.primary, 0.5) },
            '&.Mui-focused fieldset': { borderColor: tokens.primary },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        outlined: { borderRadius: 12 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          background: tokens.surface,
          backdropFilter: 'blur(30px)',
          border: `1px solid ${tokens.glassBorder}`,
          borderRadius: 24,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          background: tokens.surfaceAlt,
          border: `1px solid ${tokens.glassBorder}`,
          borderRadius: 8,
          fontSize: 12,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root:  { borderRadius: 8, height: 8, background: alpha('#fff', 0.06) },
        bar:   { borderRadius: 8 },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: tokens.surface,
          borderRight: `1px solid ${tokens.glassBorder}`,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '2px 8px',
          '&.Mui-selected': {
            background: alpha(tokens.primary, 0.15),
            color: tokens.primary,
            '&:hover': { background: alpha(tokens.primary, 0.22) },
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            background: alpha('#fff', 0.03),
            fontWeight: 600,
            color: tokens.textMuted,
            fontSize: 12,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: tokens.glassBorder },
      },
    },
  },
});

export default theme;
