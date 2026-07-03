import { useEffect, useMemo, useState } from 'react';
import { Grid, Typography, Stack, Box, TextField, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';
import Layout from '../components/layout/Layout';
import GlassCard from '../components/common/GlassCard';
import StatCard from '../components/common/StatCard';
import ExportMenu from '../components/common/ExportMenu';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import SpendingPieChart from '../components/charts/SpendingPieChart';
import { useFinanceStore } from '../store/financeStore';
import { tokens } from '../theme/theme';
import { fmt, pct, categoryColor, currentMonth } from '../lib/utils';
import { exportTransactions } from '../lib/exportUtils';
import { alpha } from '@mui/material/styles';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function Reports() {
  const { transactions, fetchTransactions, getMonthlyTrend } = useFinanceStore();
  const now = new Date();
  const [selMonth, setSelMonth] = useState(now.getMonth() + 1);
  const [selYear,  setSelYear]  = useState(now.getFullYear());

  useEffect(() => { fetchTransactions(); }, []);

  const filtered = useMemo(() =>
    transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth()+1 === selMonth && d.getFullYear() === selYear;
    }), [transactions, selMonth, selYear]);

  const totals = useMemo(() => ({
    income:     filtered.filter(t => t.type==='income').reduce((s,t)=>s+Number(t.amount),0),
    expense:    filtered.filter(t => t.type==='expense').reduce((s,t)=>s+Number(t.amount),0),
    savings:    filtered.filter(t => t.type==='savings').reduce((s,t)=>s+Number(t.amount),0),
    investment: filtered.filter(t => t.type==='investment').reduce((s,t)=>s+Number(t.amount),0),
  }), [filtered]);

  const expenseByCategory = useMemo(() => {
    const map = {};
    filtered.filter(t => t.type==='expense').forEach(t => { map[t.category] = (map[t.category]||0)+Number(t.amount); });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const trend = useMemo(() => getMonthlyTrend(12), [transactions]);
  const net   = totals.income - totals.expense;

  const years = Array.from({ length: 3 }, (_, i) => now.getFullYear() - i);

  return (
    <Layout
      title="Monthly Report"
      subtitle="A clear picture of any month"
      action={
        <Stack direction="row" spacing={1} alignItems="center">
          <TextField select value={selMonth} onChange={e => setSelMonth(Number(e.target.value))} size="small" sx={{ minWidth: 130 }}>
            {MONTHS.map((m, i) => <MenuItem key={i} value={i+1}>{m}</MenuItem>)}
          </TextField>
          <TextField select value={selYear} onChange={e => setSelYear(Number(e.target.value))} size="small" sx={{ minWidth: 90 }}>
            {years.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
          </TextField>
          <ExportMenu onExport={f => exportTransactions(filtered, f, `finflow-report-${selYear}-${selMonth}`)} />
        </Stack>
      }
    >
      <Grid container spacing={2.5}>
        <Grid item xs={6} sm={3}>
          <StatCard label="Income" value={totals.income} icon={AssessmentIcon} accent={tokens.secondary} delay={0} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard label="Expenses" value={totals.expense} icon={AssessmentIcon} accent={tokens.expense} delay={0.05} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard label="Savings" value={totals.savings} icon={AssessmentIcon} accent={tokens.savings} delay={0.1} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard label="Investments" value={totals.investment} icon={AssessmentIcon} accent={tokens.invest} delay={0.15} />
        </Grid>

        {/* Net summary */}
        <Grid item xs={12} md={4}>
          <GlassCard accent={net >= 0 ? tokens.secondary : tokens.expense} delay={0.2} sx={{ p: 3 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Net for {MONTHS[selMonth-1]}
            </Typography>
            <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 36, fontWeight: 700, mt: 1,
              color: net >= 0 ? tokens.secondary : tokens.expense }}>
              {net >= 0 ? '+' : ''}{fmt(net)}
            </Typography>
            <Stack spacing={1} sx={{ mt: 2 }}>
              {[
                { label: 'Savings Rate',   value: `${pct(totals.savings, totals.income)}%`,   color: tokens.savings  },
                { label: 'Expense Ratio',  value: `${pct(totals.expense, totals.income)}%`,   color: tokens.expense  },
                { label: 'Invest Rate',    value: `${pct(totals.investment, totals.income)}%`, color: tokens.invest  },
              ].map(r => (
                <Stack key={r.label} direction="row" justifyContent="space-between">
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>{r.label}</Typography>
                  <Typography variant="caption" fontWeight={700} sx={{ color: r.color }}>{r.value}</Typography>
                </Stack>
              ))}
            </Stack>
          </GlassCard>
        </Grid>

        <Grid item xs={12} md={8}>
          <GlassCard delay={0.22} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, fontFamily: '"Plus Jakarta Sans"' }}>
              Expense Breakdown
            </Typography>
            <SpendingPieChart data={expenseByCategory} />
          </GlassCard>
        </Grid>

        {/* 12-month trend */}
        <Grid item xs={12}>
          <GlassCard delay={0.25} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
              12-Month Overview
            </Typography>
            <MonthlyBarChart data={trend} keys={['income','expense','savings','investment']} />
          </GlassCard>
        </Grid>

        {/* Transaction table */}
        <Grid item xs={12}>
          <GlassCard delay={0.3} sx={{ p: 0, overflow: 'hidden' }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ p: 2.5, pb: 0, fontFamily: '"Plus Jakarta Sans"' }}>
              All Transactions — {MONTHS[selMonth-1]} {selYear}
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        No transactions for this period.
                      </TableCell>
                    </TableRow>
                  )}
                  {filtered.map(t => (
                    <TableRow key={t.id} hover sx={{ '&:hover': { background: 'rgba(255,255,255,0.02)' } }}>
                      <TableCell sx={{ color: 'text.secondary', fontSize: 13 }}>
                        {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </TableCell>
                      <TableCell>
                        <Box sx={{
                          display: 'inline-block', px: 1, py: 0.25, borderRadius: 1, fontSize: 12, fontWeight: 600,
                          background: alpha(
                            t.type==='income' ? tokens.secondary : t.type==='expense' ? tokens.expense :
                            t.type==='savings' ? tokens.savings : tokens.invest, 0.15),
                          color: t.type==='income' ? tokens.secondary : t.type==='expense' ? tokens.expense :
                            t.type==='savings' ? tokens.savings : tokens.invest,
                        }}>
                          {t.type}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontSize: 13 }}>{t.category}</TableCell>
                      <TableCell sx={{ fontSize: 13 }}>{t.description || '—'}</TableCell>
                      <TableCell align="right">
                        <Typography fontWeight={700} sx={{
                          fontFamily: '"JetBrains Mono"', fontSize: 13,
                          color: t.type==='expense' ? tokens.expense : tokens.secondary,
                        }}>
                          {t.type==='expense' ? '-' : '+'}{fmt(t.amount)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </GlassCard>
        </Grid>
      </Grid>
    </Layout>
  );
}
