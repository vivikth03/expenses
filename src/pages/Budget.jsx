import { useEffect, useMemo, useState } from 'react';
import {
  Grid, Button, Typography, Stack, Box, LinearProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Layout from '../components/layout/Layout';
import GlassCard from '../components/common/GlassCard';
import StatCard from '../components/common/StatCard';
import { useFinanceStore } from '../store/financeStore';
import { tokens } from '../theme/theme';
import { fmt, pct, currentMonth, EXPENSE_CATEGORIES, categoryColor } from '../lib/utils';
import { alpha } from '@mui/material/styles';

export default function Budget() {
  const { transactions, budgets, fetchTransactions, fetchBudgets, upsertBudget, deleteBudget } = useFinanceStore();
  const [open,     setOpen]    = useState(false);
  const [category, setCategory] = useState('');
  const [amount,   setAmount]  = useState('');
  const { month, year } = currentMonth();

  useEffect(() => {
    fetchTransactions();
    fetchBudgets(month, year);
  }, []);

  const expenses = useMemo(() => {
    return transactions.filter(t => {
      if (t.type !== 'expense') return false;
      const d = new Date(t.date);
      return d.getMonth() + 1 === month && d.getFullYear() === year;
    });
  }, [transactions]);

  const spendByCategory = useMemo(() => {
    const map = {};
    expenses.forEach(t => { map[t.category] = (map[t.category] || 0) + Number(t.amount); });
    return map;
  }, [expenses]);

  const totalBudget = budgets.reduce((s, b) => s + Number(b.amount), 0);
  const totalSpent  = expenses.reduce((s, t) => s + Number(t.amount), 0);
  const remaining   = totalBudget - totalSpent;

  const budgetItems = useMemo(() => {
    return budgets.map(b => ({
      ...b,
      spent:  spendByCategory[b.category] || 0,
      pct:    pct(spendByCategory[b.category] || 0, b.amount),
    }));
  }, [budgets, spendByCategory]);

  const handleSave = async () => {
    if (!category || !amount) return;
    await upsertBudget(category, Number(amount), month, year);
    setOpen(false); setCategory(''); setAmount('');
  };

  const barColor = (p) => {
    if (p >= 100) return tokens.expense;
    if (p >= 80)  return tokens.invest;
    return tokens.secondary;
  };

  return (
    <Layout
      title="Budget"
      subtitle={`${new Date(year, month-1).toLocaleString('default', { month: 'long', year: 'numeric' })}`}
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          Set Budget
        </Button>
      }
    >
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={4}>
          <StatCard label="Total Budget" value={totalBudget} icon={AccountBalanceWalletIcon} accent={tokens.primary} delay={0} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Total Spent" value={totalSpent} icon={AccountBalanceWalletIcon} accent={tokens.expense} delay={0.05} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Remaining" value={remaining} icon={AccountBalanceWalletIcon}
            accent={remaining >= 0 ? tokens.secondary : tokens.expense} delay={0.1} />
        </Grid>

        {/* Overall budget bar */}
        <Grid item xs={12}>
          <GlassCard delay={0.15} sx={{ p: 3 }}>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ fontFamily: '"Plus Jakarta Sans"' }}>Overall Budget Usage</Typography>
              <Typography variant="body2" fontWeight={700} sx={{ color: barColor(pct(totalSpent, totalBudget)) }}>
                {pct(totalSpent, totalBudget)}%
              </Typography>
            </Stack>
            <LinearProgress variant="determinate" value={Math.min(pct(totalSpent, totalBudget), 100)}
              sx={{ height: 12, borderRadius: 6,
                '& .MuiLinearProgress-bar': {
                  background: `linear-gradient(90deg, ${tokens.secondary}, ${barColor(pct(totalSpent, totalBudget))})`,
                },
              }} />
            <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Spent: {fmt(totalSpent)}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Budget: {fmt(totalBudget)}</Typography>
            </Stack>
          </GlassCard>
        </Grid>

        {/* Category budgets */}
        {budgetItems.map((item, i) => (
          <Grid item xs={12} sm={6} md={4} key={item.id}>
            <GlassCard accent={barColor(item.pct)} delay={0.05 * i} sx={{ p: 3 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                <Box>
                  <Typography variant="body2" fontWeight={700}>{item.category}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {fmt(item.spent)} of {fmt(item.amount)}
                  </Typography>
                </Box>
                {item.pct >= 100
                  ? <WarningIcon sx={{ color: tokens.expense, fontSize: 20 }} />
                  : <CheckCircleIcon sx={{ color: tokens.secondary, fontSize: 20 }} />}
              </Stack>
              <LinearProgress variant="determinate" value={Math.min(item.pct, 100)}
                sx={{ '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, ${tokens.secondary}, ${barColor(item.pct)})` } }} />
              <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
                <Typography variant="caption" sx={{ color: barColor(item.pct), fontWeight: 600 }}>
                  {item.pct}% used
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {fmt(item.amount - item.spent)} left
                </Typography>
              </Stack>
            </GlassCard>
          </Grid>
        ))}

        {budgetItems.length === 0 && (
          <Grid item xs={12}>
            <GlassCard delay={0.2} sx={{ p: 6, textAlign: 'center' }}>
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                No budgets set for this month. Click "Set Budget" to get started.
              </Typography>
            </GlassCard>
          </Grid>
        )}

        {/* Categories without budgets */}
        {Object.keys(spendByCategory).filter(cat => !budgets.find(b => b.category === cat)).length > 0 && (
          <Grid item xs={12}>
            <GlassCard delay={0.3} sx={{ p: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"', color: 'text.secondary' }}>
                UNBUDGETED SPENDING THIS MONTH
              </Typography>
              <Stack spacing={1}>
                {Object.entries(spendByCategory)
                  .filter(([cat]) => !budgets.find(b => b.category === cat))
                  .map(([cat, spent]) => (
                    <Stack key={cat} direction="row" alignItems="center" justifyContent="space-between"
                      sx={{ p: 1.5, borderRadius: 2, background: alpha(tokens.expense, 0.06) }}>
                      <Typography variant="body2">{cat}</Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ color: tokens.expense, fontFamily: '"JetBrains Mono"' }}>
                        {fmt(spent)}
                      </Typography>
                    </Stack>
                  ))}
              </Stack>
            </GlassCard>
          </Grid>
        )}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 700 }}>Set Category Budget</DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          <Stack spacing={2}>
            <TextField select label="Category" value={category} onChange={e => setCategory(e.target.value)} fullWidth>
              {EXPENSE_CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
            <TextField label="Budget Amount (₹)" type="number" value={amount} onChange={e => setAmount(e.target.value)} fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Save Budget</Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
