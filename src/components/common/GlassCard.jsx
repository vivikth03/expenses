import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import { alpha } from '@mui/material/styles';

const MotionBox = motion(Box);

/**
 * Glassmorphic card — the signature element.
 * Each card has an optional accent color that glows on hover.
 */
export default function GlassCard({
  children,
  accent,          // hex color — tints border glow
  hover = true,
  animate = true,
  delay = 0,
  sx = {},
  onClick,
  ...props
}) {
  const glowColor = accent || 'rgba(124,109,255,0.4)';

  return (
    <MotionBox
      onClick={onClick}
      initial={animate ? { opacity: 0, y: 16 } : false}
      animate={animate ? { opacity: 1,  y: 0  } : false}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hover && !onClick ? undefined : hover ? { scale: 1.01 } : undefined}
      sx={{
        background:       'rgba(255,255,255,0.04)',
        backdropFilter:   'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border:           '1px solid rgba(255,255,255,0.08)',
        borderRadius:     '20px',
        overflow:         'hidden',
        position:         'relative',
        cursor:           onClick ? 'pointer' : 'default',
        transition:       'box-shadow 0.3s ease, border-color 0.3s ease',
        '&:hover': hover ? {
          borderColor: accent ? alpha(accent, 0.5) : 'rgba(124,109,255,0.35)',
          boxShadow:   `0 8px 40px ${alpha(glowColor, 0.18)}`,
        } : {},
        ...sx,
      }}
      {...props}
    >
      {/* Subtle top-edge highlight */}
      <Box sx={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
        background: accent
          ? `linear-gradient(90deg, transparent, ${alpha(accent, 0.6)}, transparent)`
          : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
      }} />
      {children}
    </MotionBox>
  );
}
