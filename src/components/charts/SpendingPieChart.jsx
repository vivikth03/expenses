import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Box, Typography } from '@mui/material';
import { categoryColor, fmt } from '../../lib/utils';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <Box sx={{
      background: 'rgba(16,16,30,0.95)', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 2, p: '10px 14px', backdropFilter: 'blur(12px)',
    }}>
      <Typography variant="body2" fontWeight={600}>{name}</Typography>
      <Typography variant="caption" sx={{ color: '#7C6DFF' }}>{fmt(value)}</Typography>
    </Box>
  );
};

export default function SpendingPieChart({ data = [], title }) {
  if (!data.length) return (
    <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
      <Typography variant="body2">No data yet</Typography>
    </Box>
  );

  return (
    <Box sx={{ width: '100%' }}>
      {title && <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.secondary', fontWeight: 600 }}>{title}</Typography>}
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={100}
            paddingAngle={3} dataKey="value">
            {data.map(entry => (
              <Cell key={entry.name} fill={categoryColor(entry.name)} stroke="none" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={v => <span style={{ color: '#E8E8F0', fontSize: 12 }}>{v}</span>}
            iconType="circle" iconSize={8}
          />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
}
