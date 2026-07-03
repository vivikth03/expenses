import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Grid, Button, Typography, Stack, Box, LinearProgress,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Avatar,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import Layout from '../../components/layout/Layout';
import GlassCard from '../../components/common/GlassCard';
import MonthlyBarChart from '../../components/charts/MonthlyBarChart';
import { useGroupStore } from '../../store/groupStore';
import { tokens } from '../../theme/theme';
import { fmt, calculateEqualSplit, today, pct } from '../../lib/utils';
import { alpha } from '@mui/material/styles';

export default function EarningsStats() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { current, loadGroup, addEarning, deleteEarning } = useGroupStore();
  const [open,   setOpen]   = useState(false);
  const [form,   setForm]   = useState({ member_id: '', amount: '', description: '', date: today() });

  useEffect(() => { loadGroup(id); }, [id]);

  const { group, members = [], expenses = [], earnings = [] } = current || {};
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);

  const { perMember, settlements, totalEarnings, fairEarningsShare, fairExpenseShare } =
    useMemo(() => calculateEqualSplit(earnings, totalExpenses, members), [earnings, totalExpenses, members]);

  const ranked = [...perMember].sort((a, b) => b.earned - a.earned);
  const highest = ranked[0];

  const handleAdd = async () => {
    if (!form.member_id || !form.amount) return;
    await addEarning(id, form.member_id, Number(form.amount), form.description, form.date);
    setOpen(false); setForm({ member_id: '', amount: '', description: '', date: today() });
  };

  // Build bar chart data per member
  const barData = perMember.map(p => ({
    label: p.member.name.split(' ')[0],
    income: p.earned,
    expense: fairExpenseShare || 0,
  }));

  return (
    <Layout
      title="Earnings & Splits"
      subtitle={group?.name}
      action={
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate(`/groups/${id}`)}
            sx={{ borderColor: 'rgba(255,255,255,0.12)', color: 'text.secondary' }}>
            Back to Group
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
            Log Earnings
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={2.5}>
        {/* Summary cards */}
        <Grid item xs={12} sm={3}>
          <GlassCard accent={tokens.secondary} delay={0} sx={{ p: 3 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Total Earnings
            </Typography>
            <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 28, fontWeight: 700, color: tokens.secondary, mt: 1 }}>
              {fmt(totalEarnings)}
            </Typography>
          </GlassCard>
        </Grid>
        <Grid item xs={12} sm={3}>
          <GlassCard accent={tokens.primary} delay={0.05} sx={{ p: 3 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Fair Share / Person
            </Typography>
            <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 28, fontWeight: 700, color: tokens.primary, mt: 1 }}>
              {fmt(fairEarningsShare || 0)}
            </Typography>
          </GlassCard>
        </Grid>
        <Grid item xs={12} sm={3}>
          <GlassCard accent={tokens.expense} delay={0.1} sx={{ p: 3 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Expenses / Person
            </Typography>
            <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 28, fontWeight: 700, color: tokens.expense, mt: 1 }}>
              {fmt(fairExpenseShare || 0)}
            </Typography>
          </GlassCard>
        </Grid>
        <Grid item xs={12} sm={3}>
          <GlassCard accent={tokens.invest} delay={0.15} sx={{ p: 3 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Highest Earner
            </Typography>
            <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 22, fontWeight: 700, color: tokens.invest, mt: 1 }}>
              {highest ? `${highest.member.name.split(' ')[0]}: ${fmt(highest.earned)}` : '—'}
            </Typography>
          </GlassCard>
        </Grid>

        {/* Leaderboard */}
        <Grid item xs={12} md={6}>
          <GlassCard delay={0.2} sx={{ p: 3 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <EmojiEventsIcon sx={{ color: tokens.invest }} />
              <Typography variant="subtitle2" fontWeight={700} sx={{ fontFamily: '"Plus Jakarta Sans"' }}>
                Contribution Leaderboard
              </Typography>
            </Stack>
            <Stack spacing={2}>
              {ranked.map((p, i) => (
                <Box key={p.member.id}>
                  <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 0.75 }}>
                    <Typography variant="body2" fontWeight={800} sx={{
                      color: i === 0 ? tokens.invest : i === 1 ? '#C0C0C0' : '#CD7F32',
                      fontFamily: '"JetBrains Mono"', width: 20,
                    }}>
                      {i + 1}
                    </Typography>
                    <Avatar sx={{ width: 32, height: 32, background: alpha(tokens.primary, 0.3), fontSize: 12 }}>
                      {p.member.name[0]}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontWeight={600}>{p.member.name}</Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={700} sx={{ color: tokens.secondary, fontFamily: '"JetBrains Mono"' }}>
                      {fmt(p.earned)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', minWidth: 36, textAlign: 'right' }}>
                      {totalEarnings ? pct(p.earned, totalEarnings) : 0}%
                    </Typography>
                  </Stack>
                  <LinearProgress variant="determinate"
                    value={totalEarnings ? pct(p.earned, totalEarnings) : 0}
                    sx={{ ml: '52px', '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, ${tokens.secondary}, ${tokens.primary})` } }} />
                </Box>
              ))}
              {ranked.length === 0 && (
                <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 3 }}>
                  No earnings logged yet.
                </Typography>
              )}
            </Stack>
          </GlassCard>
        </Grid>

        {/* Who owes whom (equal split) */}
        <Grid item xs={12} md={6}>
          <GlassCard delay={0.22} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
              Equal Split Settlements
            </Typography>
            {settlements.length === 0 ? (
              <Typography variant="body2" sx={{ color: tokens.secondary, textAlign: 'center', py: 3 }}>
                ✓ All even! Everyone has contributed their fair share.
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {settlements.map((s, i) => (
                  <Box key={i} sx={{ p: 2, borderRadius: 2, background: alpha(tokens.expense, 0.06) }}>
                    <Typography variant="body2" fontWeight={600}>
                      <span style={{ color: tokens.expense }}>{s.from}</span>
                      {' pays '}
                      <span style={{ fontFamily: '"JetBrains Mono"', color: tokens.invest }}>{fmt(s.amount)}</span>
                      {' to '}
                      <span style={{ color: tokens.secondary }}>{s.to}</span>
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </GlassCard>
        </Grid>

        {/* Bar chart */}
        {barData.length > 0 && (
          <Grid item xs={12}>
            <GlassCard delay={0.3} sx={{ p: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
                Earned vs Fair Expense Share
              </Typography>
              <MonthlyBarChart data={barData} keys={['income', 'expense']} />
            </GlassCard>
          </Grid>
        )}

        {/* Per-member net position */}
        <Grid item xs={12}>
          <GlassCard delay={0.35} sx={{ p: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
              Net Position
            </Typography>
            <Stack spacing={1}>
              {perMember.map(p => (
                <Stack key={p.member.id} direction="row" alignItems="center" justifyContent="space-between"
                  sx={{ p: 1.5, borderRadius: 2, background: alpha(p.net >= 0 ? tokens.secondary : tokens.expense, 0.06) }}>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Avatar sx={{ width: 32, height: 32, background: alpha(tokens.primary, 0.3), fontSize: 12 }}>
                      {p.member.name[0]}
                    </Avatar>
                    <Typography variant="body2" fontWeight={600}>{p.member.name}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={3} alignItems="center">
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Earned {fmt(p.earned)}
                    </Typography>
                    <Typography variant="body2" fontWeight={800} sx={{
                      color: p.net >= 0 ? tokens.secondary : tokens.expense,
                      fontFamily: '"JetBrains Mono"',
                    }}>
                      {p.net >= 0 ? '+' : ''}{fmt(p.net)}
                    </Typography>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </GlassCard>
        </Grid>
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 700 }}>Log Earnings</DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          <Stack spacing={2}>
            <TextField select label="Member" fullWidth value={form.member_id}
              onChange={e => setForm(f => ({...f, member_id: e.target.value}))}>
              {members.map(m => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}
            </TextField>
            <TextField label="Amount (₹)" type="number" fullWidth value={form.amount}
              onChange={e => setForm(f => ({...f, amount: e.target.value}))} />
            <TextField label="Description" fullWidth value={form.description}
              onChange={e => setForm(f => ({...f, description: e.target.value}))} />
            <TextField label="Date" type="date" fullWidth value={form.date}
              onChange={e => setForm(f => ({...f, date: e.target.value}))} InputLabelProps={{ shrink: true }} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd} disabled={!form.member_id || !form.amount}>Log</Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
