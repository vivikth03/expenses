import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Box, Typography } from '@mui/material';
import { tokens } from '../../theme/theme';
import { fmtShort } from '../../lib/utils';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value;
  return (
    <Box sx={{
      background: 'rgba(16,16,30,0.95)', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 2, p: '10px 14px', backdropFilter: 'blur(12px)',
    }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Typography variant="body2" fontWeight={700} sx={{ color: val >= 0 ? tokens.secondary : tokens.expense }}>
        {fmtShort(val)}
      </Typography>
    </Box>
  );
};

export default function NetWorthLineChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data}>
        <defs>
          <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={tokens.primary} stopOpacity={0.3} />
            <stop offset="100%" stopColor={tokens.primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: tokens.textMuted, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={fmtShort} tick={{ fill: tokens.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} width={52} />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={0} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
        <Line
          type="monotone" dataKey="net" stroke={tokens.primary}
          strokeWidth={2.5} dot={{ fill: tokens.primary, r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6, fill: tokens.primary }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
