import { useEffect, useMemo, useState } from 'react';
import {
  Grid, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Chip, Typography, Box, Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import Layout from '../components/layout/Layout';
import GlassCard from '../components/common/GlassCard';
import StatCard from '../components/common/StatCard';
import ExportMenu from '../components/common/ExportMenu';
import TransactionDialog from '../components/common/TransactionDialog';
import SpendingPieChart from '../components/charts/SpendingPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import { useFinanceStore } from '../store/financeStore';
import { tokens } from '../theme/theme';
import { fmt, categoryColor, currentMonth } from '../lib/utils';
import { exportTransactions } from '../lib/exportUtils';
import { alpha } from '@mui/material/styles';

export default function Income() {
  const { transactions, fetchTransactions, addTransaction, updateTransaction, deleteTransaction, getByCategory, getMonthlyTrend } = useFinanceStore();
  const [open,    setOpen]    = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => { fetchTransactions({ type: 'income' }); }, []);

  const income = useMemo(() => transactions.filter(t => t.type === 'income'), [transactions]);

  const { month, year } = currentMonth();
  const thisMonth = income.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });

  const total      = income.reduce((s, t) => s + Number(t.amount), 0);
  const monthTotal = thisMonth.reduce((s, t) => s + Number(t.amount), 0);
  const avgMonthly = total / 6;

  const byCategory = useMemo(() => {
    const map = {};
    income.forEach(t => { map[t.category] = (map[t.category] || 0) + Number(t.amount); });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [income]);

  const trend = useMemo(() => getMonthlyTrend(6), [transactions]);

  const handleSave = async (payload) => {
    if (editing?.id) await updateTransaction(editing.id, payload);
    else await addTransaction(payload);
    setEditing(null);
  };

  const handleEdit = (t) => { setEditing(t); setOpen(true); };
  const handleDelete = async (id) => { if (confirm('Delete this entry?')) await deleteTransaction(id); };

  return (
    <Layout
      title="Income"
      subtitle="Track all your earnings"
      action={
        <Stack direction="row" spacing={1}>
          <ExportMenu onExport={f => exportTransactions(income, f, 'finflow-income')} />
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setEditing(null); setOpen(true); }}>
            Add Income
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={4}>
          <StatCard label="This Month" value={monthTotal} icon={TrendingUpIcon} accent={tokens.secondary} delay={0} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="All Time" value={total} icon={TrendingUpIcon} accent={tokens.secondary} delay={0.05} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Avg Monthly (6m)" value={avgMonthly} icon={TrendingUpIcon} accent={tokens.secondary} delay={0.1} />
        </Grid>

        <Grid item xs={12} md={5}>
          <GlassCard delay={0.15} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, fontFamily: '"Plus Jakarta Sans"' }}>By Source</Typography>
            <SpendingPieChart data={byCategory} />
          </GlassCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <GlassCard delay={0.18} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>Monthly Trend</Typography>
            <MonthlyBarChart data={trend} keys={['income']} />
          </GlassCard>
        </Grid>

        <Grid item xs={12}>
          <GlassCard delay={0.2} sx={{ p: 0, overflow: 'hidden' }}>
            <Box sx={{ p: 2.5, pb: 0 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ fontFamily: '"Plus Jakarta Sans"' }}>All Income</Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Source / Note</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {income.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        No income recorded yet. Add your first entry.
                      </TableCell>
                    </TableRow>
                  )}
                  {income.map(t => (
                    <TableRow key={t.id} hover sx={{ '&:hover': { background: 'rgba(255,255,255,0.02)' } }}>
                      <TableCell sx={{ color: 'text.secondary', fontSize: 13 }}>
                        {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>{t.description || '—'}</Typography>
                        {t.is_recurring && <Chip label="Recurring" size="small" sx={{ ml: 1, height: 18, fontSize: 10, background: alpha(tokens.primary, 0.15), color: tokens.primary }} />}
                      </TableCell>
                      <TableCell>
                        <Chip label={t.category} size="small"
                          sx={{ background: alpha(categoryColor(t.category), 0.15), color: categoryColor(t.category), fontWeight: 600 }} />
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight={700} sx={{ color: tokens.secondary, fontFamily: '"JetBrains Mono"' }}>
                          +{fmt(t.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <IconButton size="small" onClick={() => handleEdit(t)} sx={{ color: 'text.secondary' }}><EditIcon fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => handleDelete(t.id)} sx={{ color: tokens.expense, ml: 0.5 }}><DeleteIcon fontSize="small" /></IconButton>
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
        open={open} onClose={() => { setOpen(false); setEditing(null); }}
        onSave={handleSave} type="income" initial={editing}
      />
    </Layout>
  );
}
