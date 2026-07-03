import { useEffect, useState } from 'react';
import {
  Grid, Button, Typography, Stack, Box, Chip, Switch,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import RepeatIcon from '@mui/icons-material/Repeat';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import Layout from '../components/layout/Layout';
import GlassCard from '../components/common/GlassCard';
import StatCard from '../components/common/StatCard';
import { useFinanceStore } from '../store/financeStore';
import { tokens } from '../theme/theme';
import { fmt, daysUntil, EXPENSE_CATEGORIES, INCOME_CATEGORIES, currentMonth } from '../lib/utils';
import { alpha } from '@mui/material/styles';

const INTERVALS = ['monthly', 'weekly', 'yearly'];

const emptyForm = { name: '', amount: '', category: 'Housing', bill_type: 'expense', due_day: 1, interval: 'monthly', notes: '' };

export default function RecurringBills() {
  const { recurring, fetchRecurring, addRecurring, updateRecurring, deleteRecurring, processRecurring } = useFinanceStore();
  const [open,    setOpen]    = useState(false);
  const [form,    setForm]    = useState(emptyForm);
  const [processed, setProcessed] = useState(null);

  useEffect(() => { fetchRecurring(); }, []);

  const active   = recurring.filter(r => r.is_active);
  const inactive = recurring.filter(r => !r.is_active);
  const monthlyTotal = active
    .filter(r => r.bill_type==='expense' && r.interval==='monthly')
    .reduce((s, r) => s + Number(r.amount), 0);

  const upcoming = active
    .filter(r => r.next_due)
    .map(r => ({ ...r, daysLeft: daysUntil(r.next_due) }))
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 5);

  const handleSave = async () => {
    await addRecurring({ ...form, amount: Number(form.amount), due_day: Number(form.due_day) });
    setOpen(false); setForm(emptyForm);
  };

  const handleProcess = async () => {
    const n = await processRecurring();
    setProcessed(n);
  };

  const dueColor = (days) => {
    if (days < 0)  return tokens.expense;
    if (days <= 3) return tokens.invest;
    return tokens.secondary;
  };

  return (
    <Layout
      title="Recurring Bills"
      subtitle="Automated reminders and auto-posting"
      action={
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<NotificationsActiveIcon />} onClick={handleProcess}
            sx={{ borderColor: 'rgba(255,255,255,0.12)', color: 'text.secondary' }}>
            Process Due
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
            Add Bill
          </Button>
        </Stack>
      }
    >
      {processed !== null && (
        <Alert severity={processed > 0 ? 'success' : 'info'} sx={{ mb: 2, borderRadius: 3 }}
          onClose={() => setProcessed(null)}>
          {processed > 0 ? `${processed} recurring bill(s) auto-posted to your transactions.` : 'No bills due today.'}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={4}>
          <StatCard label="Monthly Recurring" value={monthlyTotal} icon={RepeatIcon} accent={tokens.primary} delay={0} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Active Bills" value={active.length} icon={RepeatIcon} accent={tokens.secondary} prefix="" delay={0.05} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Due This Week" value={upcoming.filter(r => r.daysLeft <= 7 && r.daysLeft >= 0).length}
            icon={RepeatIcon} accent={tokens.invest} prefix="" delay={0.1} />
        </Grid>

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <Grid item xs={12} md={5}>
            <GlassCard delay={0.15} sx={{ p: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
                Coming Up
              </Typography>
              <Stack spacing={1.5}>
                {upcoming.map(r => (
                  <Stack key={r.id} direction="row" alignItems="center" justifyContent="space-between"
                    sx={{ p: 1.5, borderRadius: 2, background: alpha(dueColor(r.daysLeft), 0.06) }}>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>{r.name}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {r.interval} · due {new Date(r.next_due).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography fontWeight={700} sx={{ color: dueColor(r.daysLeft), fontFamily: '"JetBrains Mono"', fontSize: 13 }}>
                        {fmt(r.amount)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: dueColor(r.daysLeft) }}>
                        {r.daysLeft < 0 ? 'Overdue' : r.daysLeft === 0 ? 'Due today' : `${r.daysLeft}d left`}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </GlassCard>
          </Grid>
        )}

        {/* All bills */}
        <Grid item xs={12} md={upcoming.length > 0 ? 7 : 12}>
          <GlassCard delay={0.2} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
              All Recurring Bills
            </Typography>
            <Stack spacing={1.5}>
              {recurring.length === 0 && (
                <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
                  No recurring bills set up yet.
                </Typography>
              )}
              {recurring.map((r, i) => (
                <GlassCard key={r.id} accent={r.bill_type==='income' ? tokens.secondary : tokens.expense}
                  animate delay={0.04 * i} hover={false}
                  sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: '14px' }}>
                  <Box sx={{
                    width: 40, height: 40, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: alpha(r.bill_type==='income' ? tokens.secondary : tokens.expense, 0.15),
                  }}>
                    <RepeatIcon sx={{ color: r.bill_type==='income' ? tokens.secondary : tokens.expense, fontSize: 18 }} />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" fontWeight={600}>{r.name}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.25 }}>
                      <Chip label={r.interval} size="small" sx={{ height: 18, fontSize: 10 }} />
                      <Chip label={`Day ${r.due_day}`} size="small" sx={{ height: 18, fontSize: 10 }} />
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{r.category}</Typography>
                    </Stack>
                  </Box>
                  <Typography fontWeight={700} sx={{
                    fontFamily: '"JetBrains Mono"',
                    color: r.bill_type==='income' ? tokens.secondary : tokens.expense,
                  }}>
                    {r.bill_type === 'expense' ? '-' : '+'}{fmt(r.amount)}
                  </Typography>
                  <Switch
                    size="small" checked={r.is_active}
                    onChange={e => updateRecurring(r.id, { is_active: e.target.checked })}
                  />
                  <IconButton size="small" onClick={() => deleteRecurring(r.id)} sx={{ color: tokens.expense }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </GlassCard>
              ))}
            </Stack>
          </GlassCard>
        </Grid>
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 700 }}>Add Recurring Bill</DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField label="Name" fullWidth value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Amount (₹)" type="number" fullWidth value={form.amount} onChange={e => setForm(f => ({...f, amount: e.target.value}))} />
            </Grid>
            <Grid item xs={6}>
              <TextField select label="Type" fullWidth value={form.bill_type} onChange={e => setForm(f => ({...f, bill_type: e.target.value}))}>
                <MenuItem value="expense">Expense</MenuItem>
                <MenuItem value="income">Income</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField select label="Category" fullWidth value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                {(form.bill_type==='expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(c => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField select label="Interval" fullWidth value={form.interval} onChange={e => setForm(f => ({...f, interval: e.target.value}))}>
                {INTERVALS.map(i => <MenuItem key={i} value={i}>{i.charAt(0).toUpperCase()+i.slice(1)}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField label="Due Day (1-31)" type="number" fullWidth value={form.due_day}
                onChange={e => setForm(f => ({...f, due_day: e.target.value}))} inputProps={{ min:1, max:31 }} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Notes (optional)" fullWidth value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={!form.name || !form.amount}>Add Bill</Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
