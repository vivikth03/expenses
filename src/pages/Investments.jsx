import { useEffect, useMemo, useState } from 'react';
import { Grid, Button, Typography, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import DeleteIcon from '@mui/icons-material/Delete';
import Layout from '../components/layout/Layout';
import GlassCard from '../components/common/GlassCard';
import StatCard from '../components/common/StatCard';
import ExportMenu from '../components/common/ExportMenu';
import TransactionDialog from '../components/common/TransactionDialog';
import SpendingPieChart from '../components/charts/SpendingPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import { useFinanceStore } from '../store/financeStore';
import { tokens } from '../theme/theme';
import { fmt, categoryColor, currentMonth, pct } from '../lib/utils';
import { exportTransactions } from '../lib/exportUtils';
import { alpha } from '@mui/material/styles';

export default function Investments() {
  const { transactions, fetchTransactions, addTransaction, deleteTransaction, getMonthlyTrend } = useFinanceStore();
  const [open, setOpen] = useState(false);

  useEffect(() => { fetchTransactions(); }, []);

  const investments = useMemo(() => transactions.filter(t => t.type === 'investment'), [transactions]);
  const total = investments.reduce((s, t) => s + Number(t.amount), 0);

  const { month, year } = currentMonth();
  const thisMonth = investments
    .filter(t => { const d = new Date(t.date); return d.getMonth()+1===month && d.getFullYear()===year; })
    .reduce((s, t) => s + Number(t.amount), 0);

  const byType = useMemo(() => {
    const map = {};
    investments.forEach(t => { map[t.category] = (map[t.category] || 0) + Number(t.amount); });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [investments]);

  const trend = useMemo(() => getMonthlyTrend(6), [transactions]);

  return (
    <Layout
      title="Investments"
      subtitle="Watch your wealth grow"
      action={
        <Stack direction="row" spacing={1}>
          <ExportMenu onExport={f => exportTransactions(investments, f, 'finflow-investments')} />
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}
            sx={{ background: `linear-gradient(135deg, ${tokens.invest}, #e09020)`, boxShadow: `0 4px 20px ${alpha(tokens.invest, 0.35)}` }}>
            Log Investment
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={4}>
          <StatCard label="Total Invested" value={total} icon={ShowChartIcon} accent={tokens.invest} delay={0} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="This Month" value={thisMonth} icon={ShowChartIcon} accent={tokens.invest} delay={0.05} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Categories" value={byType.length} icon={ShowChartIcon} accent={tokens.invest} prefix="" delay={0.1} />
        </Grid>

        <Grid item xs={12} md={5}>
          <GlassCard delay={0.15} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, fontFamily: '"Plus Jakarta Sans"' }}>Portfolio Breakdown</Typography>
            <SpendingPieChart data={byType} />
          </GlassCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <GlassCard delay={0.18} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>Monthly Investments</Typography>
            <MonthlyBarChart data={trend} keys={['investment']} />
          </GlassCard>
        </Grid>

        {/* Portfolio allocation cards */}
        <Grid item xs={12}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, fontFamily: '"Plus Jakarta Sans"', color: 'text.secondary' }}>
            PORTFOLIO ALLOCATION
          </Typography>
          <Grid container spacing={2}>
            {byType.map((item, i) => (
              <Grid item xs={6} sm={4} md={3} key={item.name}>
                <GlassCard accent={tokens.invest} delay={0.05 * i} sx={{ p: 2.5, textAlign: 'center' }}>
                  <Typography variant="h5" fontWeight={800} sx={{ color: tokens.invest, fontFamily: '"JetBrains Mono"' }}>
                    {pct(item.value, total)}%
                  </Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>{item.name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>{fmt(item.value)}</Typography>
                </GlassCard>
              </Grid>
            ))}
          </Grid>
        </Grid>

        <Grid item xs={12}>
          <GlassCard delay={0.3} sx={{ p: 0, overflow: 'hidden' }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ p: 2.5, pb: 0, fontFamily: '"Plus Jakarta Sans"' }}>
              Investment Log
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Note</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {investments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        No investments logged yet.
                      </TableCell>
                    </TableRow>
                  )}
                  {investments.map(t => (
                    <TableRow key={t.id} hover sx={{ '&:hover': { background: 'rgba(255,255,255,0.02)' } }}>
                      <TableCell sx={{ color: 'text.secondary', fontSize: 13 }}>
                        {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                      </TableCell>
                      <TableCell><Typography variant="body2">{t.description || '—'}</Typography></TableCell>
                      <TableCell>
                        <Chip label={t.category} size="small"
                          sx={{ background: alpha(categoryColor(t.category), 0.15), color: categoryColor(t.category), fontWeight: 600 }} />
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight={700} sx={{ color: tokens.invest, fontFamily: '"JetBrains Mono"' }}>
                          {fmt(t.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <IconButton size="small" onClick={() => deleteTransaction(t.id)} sx={{ color: tokens.expense }}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </GlassCard>
        </Grid>
      </Grid>

      <TransactionDialog
        open={open} onClose={() => setOpen(false)}
        onSave={p => addTransaction(p)} type="investment"
      />
    </Layout>
  );
}
