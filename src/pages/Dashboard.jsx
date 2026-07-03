import { useEffect, useMemo } from 'react';
import { Grid, Box, Typography, Stack, Chip, LinearProgress } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import SavingsIcon from '@mui/icons-material/Savings';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import Layout from '../components/layout/Layout';
import GlassCard from '../components/common/GlassCard';
import StatCard from '../components/common/StatCard';
import SpendingPieChart from '../components/charts/SpendingPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import NetWorthLineChart from '../components/charts/NetWorthLineChart';
import { useFinanceStore } from '../store/financeStore';
import { useAuthStore } from '../store/authStore';
import { tokens } from '../theme/theme';
import { fmt, fmtShort, pct, currentMonth } from '../lib/utils';
import { alpha } from '@mui/material/styles';

export default function Dashboard() {
  const { profile } = useAuthStore();
  const { transactions, fetchTransactions, getByCategory, getMonthlyTrend, processRecurring } = useFinanceStore();

  useEffect(() => {
    fetchTransactions();
    processRecurring();
  }, []);

  const totals = useMemo(() => {
    const { month, year } = currentMonth();
    const thisMonth = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() + 1 === month && d.getFullYear() === year;
    });
    const income     = thisMonth.filter(t => t.type === 'income').reduce((s,t)     => s + Number(t.amount), 0);
    const expense    = thisMonth.filter(t => t.type === 'expense').reduce((s,t)    => s + Number(t.amount), 0);
    const savings    = thisMonth.filter(t => t.type === 'savings').reduce((s,t)    => s + Number(t.amount), 0);
    const investment = thisMonth.filter(t => t.type === 'investment').reduce((s,t) => s + Number(t.amount), 0);
    const net        = income - expense;
    return { income, expense, savings, investment, net };
  }, [transactions]);

  const spendingByCategory = useMemo(() => getByCategory('expense'), [transactions]);
  const monthlyTrend       = useMemo(() => getMonthlyTrend(6),       [transactions]);

  const netWorthData = useMemo(() => {
    return monthlyTrend.map(m => ({
      label: m.label,
      net:   m.income - m.expense,
    }));
  }, [monthlyTrend]);

  const savingRate = pct(totals.savings, totals.income);
  const recentTxns = transactions.slice(0, 8);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Layout
      title="Dashboard"
      subtitle={`${greeting}, ${profile?.full_name?.split(' ')[0] || 'there'} 👋`}
    >
      <Grid container spacing={2.5}>
        {/* KPI Cards */}
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Income this month" value={totals.income} icon={TrendingUpIcon} accent={tokens.secondary} delay={0} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Expenses this month" value={totals.expense} icon={TrendingDownIcon} accent={tokens.expense} delay={0.05} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Total Saved" value={totals.savings} icon={SavingsIcon} accent={tokens.savings} delay={0.1} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Investments" value={totals.investment} icon={ShowChartIcon} accent={tokens.invest} delay={0.15} />
        </Grid>

        {/* Net Balance */}
        <Grid item xs={12} md={5}>
          <GlassCard accent={totals.net >= 0 ? tokens.secondary : tokens.expense} delay={0.2}
            sx={{ p: 3, height: '100%' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Net Balance
            </Typography>
            <Typography sx={{
              fontFamily: '"JetBrains Mono"', fontSize: { xs: 32, md: 40 }, fontWeight: 700, mt: 1,
              color: totals.net >= 0 ? tokens.secondary : tokens.expense,
            }}>
              {totals.net >= 0 ? '+' : ''}{fmtShort(totals.net)}
            </Typography>

            <Box sx={{ mt: 3 }}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>Saving Rate</Typography>
                <Typography variant="caption" fontWeight={700} sx={{ color: tokens.savings }}>{savingRate}%</Typography>
              </Stack>
              <LinearProgress
                variant="determinate" value={Math.min(savingRate, 100)}
                sx={{ '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, ${tokens.savings}, ${tokens.primary})` } }}
              />
            </Box>

            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Chip label={`Expense ratio: ${pct(totals.expense, totals.income)}%`}
                size="small" sx={{ background: alpha(tokens.expense, 0.12), color: tokens.expense, fontSize: 11 }} />
            </Stack>
          </GlassCard>
        </Grid>

        {/* Spending Pie */}
        <Grid item xs={12} md={7}>
          <GlassCard delay={0.22} sx={{ p: 3, height: '100%' }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, fontFamily: '"Plus Jakarta Sans"' }}>
              Spending by Category
            </Typography>
            <SpendingPieChart data={spendingByCategory} />
          </GlassCard>
        </Grid>

        {/* Monthly Bar */}
        <Grid item xs={12} lg={8}>
          <GlassCard delay={0.25} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
              6-Month Overview
            </Typography>
            <MonthlyBarChart data={monthlyTrend} keys={['income','expense','savings','investment']} />
          </GlassCard>
        </Grid>

        {/* Net Worth Line */}
        <Grid item xs={12} lg={4}>
          <GlassCard delay={0.28} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
              Monthly Net
            </Typography>
            <NetWorthLineChart data={netWorthData} />
          </GlassCard>
        </Grid>

        {/* Recent Transactions */}
        <Grid item xs={12}>
          <GlassCard delay={0.3} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
              Recent Transactions
            </Typography>
            <Stack spacing={0.5}>
              {recentTxns.length === 0 && (
                <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
                  No transactions yet. Start by adding income or an expense.
                </Typography>
              )}
              {recentTxns.map(t => (
                <Stack key={t.id} direction="row" alignItems="center" justifyContent="space-between"
                  sx={{ p: 1.5, borderRadius: 2, '&:hover': { background: 'rgba(255,255,255,0.03)' } }}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box sx={{
                      width: 36, height: 36, borderRadius: '10px', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      background: alpha(
                        t.type === 'income' ? tokens.secondary :
                        t.type === 'expense' ? tokens.expense :
                        t.type === 'savings' ? tokens.savings : tokens.invest, 0.15),
                    }}>
                      <Typography sx={{
                        color: t.type === 'income' ? tokens.secondary :
                               t.type === 'expense' ? tokens.expense :
                               t.type === 'savings' ? tokens.savings : tokens.invest,
                        fontSize: 16,
                      }}>
                        {t.type === 'income' ? '↑' : t.type === 'expense' ? '↓' : t.type === 'savings' ? '◎' : '◈'}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>{t.description || t.category}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {t.category} · {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography fontWeight={700} sx={{
                    fontFamily: '"JetBrains Mono"',
                    color: t.type === 'income' ? tokens.secondary :
                           t.type === 'expense' ? tokens.expense :
                           t.type === 'savings' ? tokens.savings : tokens.invest,
                  }}>
                    {t.type === 'expense' ? '-' : '+'}{fmt(t.amount)}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </GlassCard>
        </Grid>
      </Grid>
    </Layout>
  );
}
