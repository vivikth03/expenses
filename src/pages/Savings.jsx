import { useEffect, useMemo, useState } from 'react';
import { Grid, Button, Typography, Box, Stack, LinearProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SavingsIcon from '@mui/icons-material/Savings';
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

export default function Savings() {
  const { transactions, fetchTransactions, addTransaction, updateTransaction, getMonthlyTrend } = useFinanceStore();
  const [open, setOpen] = useState(false);

  useEffect(() => { fetchTransactions(); }, []);

  const savings = useMemo(() => transactions.filter(t => t.type === 'savings'), [transactions]);
  const income  = useMemo(() => transactions.filter(t => t.type === 'income'),  [transactions]);

  const total        = savings.reduce((s, t) => s + Number(t.amount), 0);
  const totalIncome  = income.reduce((s,  t) => s + Number(t.amount), 0);
  const savingsRate  = pct(total, totalIncome);
  const { month, year } = currentMonth();
  const thisMonth = savings
    .filter(t => { const d = new Date(t.date); return d.getMonth()+1===month && d.getFullYear()===year; })
    .reduce((s, t) => s + Number(t.amount), 0);

  const byGoal = useMemo(() => {
    const map = {};
    savings.forEach(t => { map[t.category] = (map[t.category] || 0) + Number(t.amount); });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [savings]);

  const trend = useMemo(() => getMonthlyTrend(6), [transactions]);

  return (
    <Layout
      title="Savings"
      subtitle="Track your goals"
      action={
        <Stack direction="row" spacing={1}>
          <ExportMenu onExport={f => exportTransactions(savings, f, 'finflow-savings')} />
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}
            sx={{ background: `linear-gradient(135deg, ${tokens.savings}, #00a8cc)`, boxShadow: `0 4px 20px ${alpha(tokens.savings, 0.35)}` }}>
            Add Savings
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={4}>
          <StatCard label="Total Saved" value={total} icon={SavingsIcon} accent={tokens.savings} delay={0} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="This Month" value={thisMonth} icon={SavingsIcon} accent={tokens.savings} delay={0.05} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <GlassCard accent={tokens.savings} delay={0.1} sx={{ p: 3 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Savings Rate
            </Typography>
            <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 36, fontWeight: 700, color: tokens.savings, mt: 0.5 }}>
              {savingsRate}%
            </Typography>
            <LinearProgress variant="determinate" value={Math.min(savingsRate, 100)} sx={{
              mt: 1.5,
              '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, ${tokens.savings}, ${tokens.primary})` }
            }} />
            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
              Target: 20% of income
            </Typography>
          </GlassCard>
        </Grid>

        {/* Savings Goals breakdown */}
        <Grid item xs={12} md={5}>
          <GlassCard delay={0.15} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, fontFamily: '"Plus Jakarta Sans"' }}>By Goal</Typography>
            <SpendingPieChart data={byGoal} />
          </GlassCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <GlassCard delay={0.18} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>Monthly Savings</Typography>
            <MonthlyBarChart data={trend} keys={['savings']} />
          </GlassCard>
        </Grid>

        {/* Goal cards */}
        <Grid item xs={12}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, fontFamily: '"Plus Jakarta Sans"', color: 'text.secondary' }}>
            SAVINGS GOALS
          </Typography>
          <Grid container spacing={2}>
            {byGoal.map((goal, i) => (
              <Grid item xs={12} sm={6} md={4} key={goal.name}>
                <GlassCard accent={tokens.savings} delay={0.05 * i} hover sx={{ p: 3 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                    <Typography variant="body2" fontWeight={700}>{goal.name}</Typography>
                    <Typography variant="caption" sx={{ color: tokens.savings, fontFamily: '"JetBrains Mono"', fontWeight: 600 }}>
                      {fmt(goal.value)}
                    </Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={Math.min(pct(goal.value, total), 100)}
                    sx={{ '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, ${tokens.savings}, ${tokens.primary})` } }} />
                  <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                    {pct(goal.value, total)}% of total savings
                  </Typography>
                </GlassCard>
              </Grid>
            ))}
            {byGoal.length === 0 && (
              <Grid item xs={12}>
                <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
                  Start adding to your savings goals!
                </Typography>
              </Grid>
            )}
          </Grid>
        </Grid>
      </Grid>

      <TransactionDialog
        open={open} onClose={() => setOpen(false)}
        onSave={p => addTransaction(p)} type="savings"
      />
    </Layout>
  );
}
