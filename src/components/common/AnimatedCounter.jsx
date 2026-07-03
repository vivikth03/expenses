import { useEffect, useRef } from 'react';
import { Typography } from '@mui/material';
import { animate } from 'framer-motion';

export default function AnimatedCounter({ value = 0, prefix = '₹', suffix = '', sx = {}, variant = 'h4' }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(v) {
        node.textContent = prefix + v.toLocaleString('en-IN', { maximumFractionDigits: 0 }) + suffix;
      },
    });
    return controls.stop;
  }, [value, prefix, suffix]);

  return (
    <Typography
      ref={ref}
      variant={variant}
      sx={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 600, ...sx }}
    >
      {prefix}0{suffix}
    </Typography>
  );
}
