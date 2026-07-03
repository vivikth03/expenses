import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Box, Typography } from '@mui/material';
import { tokens } from '../../theme/theme';
import { fmtShort } from '../../lib/utils';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{
      background: 'rgba(16,16,30,0.95)', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 2, p: '10px 14px', backdropFilter: 'blur(12px)', minWidth: 160,
    }}>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, mb: 1, display: 'block' }}>{label}</Typography>
      {payload.map(p => (
        <Box key={p.name} sx={{ display: 'flex', justifyContent: 'space-between', gap: 3, py: 0.25 }}>
          <Typography variant="caption" sx={{ color: p.fill }}>{p.name}</Typography>
          <Typography variant="caption" fontWeight={600}>{fmtShort(p.value)}</Typography>
        </Box>
      ))}
    </Box>
  );
};

export default function MonthlyBarChart({ data = [], keys = ['income','expense','savings'] }) {
  const colorMap = {
    income: tokens.secondary, expense: tokens.expense,
    savings: tokens.savings, investment: tokens.invest,
  };

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} barCategoryGap="30%" barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: tokens.textMuted, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={fmtShort} tick={{ fill: tokens.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} width={52} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Legend formatter={v => <span style={{ color: tokens.text, fontSize: 12, textTransform: 'capitalize' }}>{v}</span>} />
        {keys.map(k => (
          <Bar key={k} dataKey={k} fill={colorMap[k]} radius={[6, 6, 0, 0]} maxBarSize={36} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
