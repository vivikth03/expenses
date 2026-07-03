import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Grid, Button, Typography, Stack, Box, Chip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Divider, Tab, Tabs,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import Layout from '../../components/layout/Layout';
import GlassCard from '../../components/common/GlassCard';
import { useGroupStore } from '../../store/groupStore';
import { tokens } from '../../theme/theme';
import { fmt, calculateSettlements, today, EXPENSE_CATEGORIES, categoryColor } from '../../lib/utils';
import { alpha } from '@mui/material/styles';

const EXPENSE_DEFAULT = { description: '', amount: '', category: 'Food & Dining', date: today(), paid_by: '', split_type: 'equal' };
const MEMBER_DEFAULT  = { name: '', email: '' };

export default function GroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { current, loadGroup, addExpense, deleteExpense, settleExpense, addMember, removeMember, loading } = useGroupStore();

  const [tab,         setTab]         = useState(0);
  const [expOpen,     setExpOpen]     = useState(false);
  const [memberOpen,  setMemberOpen]  = useState(false);
  const [expForm,     setExpForm]     = useState(EXPENSE_DEFAULT);
  const [memberForm,  setMemberForm]  = useState(MEMBER_DEFAULT);

  useEffect(() => { loadGroup(id); }, [id]);

  const { group, members = [], expenses = [], earnings = [] } = current || {};

  // Balance calculations
  const settlements = useMemo(() => {
    if (!members.length || !expenses.length) return [];
    return calculateSettlements(expenses, members);
  }, [expenses, members]);

  const memberName = (memberId) => members.find(m => m.id === memberId)?.name || 'Unknown';
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);

  const handleAddExpense = async () => {
    if (!expForm.description || !expForm.amount || !expForm.paid_by) return;
    const amount = Number(expForm.amount);
    // Equal split by default
    const splits = members.map(m => ({ member_id: m.id, amount: +(amount / members.length).toFixed(2) }));
    await addExpense(id, { ...expForm, amount }, splits);
    setExpOpen(false); setExpForm(EXPENSE_DEFAULT);
  };

  const handleAddMember = async () => {
    if (!memberForm.name) return;
    await addMember(id, memberForm);
    setMemberOpen(false); setMemberForm(MEMBER_DEFAULT);
  };

  if (!current && loading) return (
    <Layout title="Loading…"><Typography>Loading group…</Typography></Layout>
  );

  return (
    <Layout
      title={group?.name || 'Group'}
      subtitle={group?.type}
      action={
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/groups')}
            sx={{ borderColor: 'rgba(255,255,255,0.12)', color: 'text.secondary' }}>
            Back
          </Button>
          <Button variant="outlined" startIcon={<PersonAddIcon />} onClick={() => setMemberOpen(true)}
            sx={{ borderColor: 'rgba(255,255,255,0.12)', color: 'text.secondary' }}>
            Add Member
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setExpOpen(true)}>
            Add Expense
          </Button>
        </Stack>
      }
    >
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}
        TabIndicatorProps={{ style: { background: tokens.primary } }}>
        <Tab label="Expenses" sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 600, textTransform: 'none' }} />
        <Tab label="Members" sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 600, textTransform: 'none' }} />
        <Tab label="Settle Up" sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 600, textTransform: 'none' }} />
      </Tabs>

      {/* Tab 0: Expenses */}
      {tab === 0 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={4}>
            <GlassCard delay={0} sx={{ p: 3 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Total Expenses
              </Typography>
              <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 32, fontWeight: 700, color: tokens.expense, mt: 1 }}>
                {fmt(totalExpenses)}
              </Typography>
            </GlassCard>
          </Grid>
          <Grid item xs={12} sm={4}>
            <GlassCard delay={0.05} sx={{ p: 3 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Per Person (equal)
              </Typography>
              <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 32, fontWeight: 700, color: tokens.primary, mt: 1 }}>
                {members.length ? fmt(totalExpenses / members.length) : '₹0'}
              </Typography>
            </GlassCard>
          </Grid>
          <Grid item xs={12} sm={4}>
            <GlassCard delay={0.1} sx={{ p: 3 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Expenses Count
              </Typography>
              <Typography sx={{ fontFamily: '"JetBrains Mono"', fontSize: 32, fontWeight: 700, color: tokens.savings, mt: 1 }}>
                {expenses.length}
              </Typography>
            </GlassCard>
          </Grid>

          <Grid item xs={12}>
            <GlassCard delay={0.15} sx={{ p: 0, overflow: 'hidden' }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Paid By</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {expenses.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                          No expenses yet. Add the first one.
                        </TableCell>
                      </TableRow>
                    )}
                    {expenses.map(exp => (
                      <TableRow key={exp.id} hover sx={{ '&:hover': { background: 'rgba(255,255,255,0.02)' } }}>
                        <TableCell sx={{ color: 'text.secondary', fontSize: 13 }}>
                          {new Date(exp.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </TableCell>
                        <TableCell fontWeight={500}>{exp.description}</TableCell>
                        <TableCell>
                          <Chip label={exp.category} size="small"
                            sx={{ background: alpha(categoryColor(exp.category), 0.15), color: categoryColor(exp.category), fontWeight: 600 }} />
                        </TableCell>
                        <TableCell sx={{ fontSize: 13 }}>{memberName(exp.paid_by)}</TableCell>
                        <TableCell align="right">
                          <Typography fontWeight={700} sx={{ color: tokens.expense, fontFamily: '"JetBrains Mono"' }}>
                            {fmt(exp.amount)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton size="small" onClick={() => deleteExpense(exp.id)} sx={{ color: tokens.expense }}>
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
      )}

      {/* Tab 1: Members */}
      {tab === 1 && (
        <Grid container spacing={2}>
          {members.map((m, i) => {
            const paid = expenses
              .filter(e => e.paid_by === m.id)
              .reduce((s, e) => s + Number(e.amount), 0);
            const owed = expenses
              .flatMap(e => e.splits || [])
              .filter(s => s.member_id === m.id)
              .reduce((s, sp) => s + Number(sp.amount), 0);
            const net = paid - owed;
            return (
              <Grid item xs={12} sm={6} md={4} key={m.id}>
                <GlassCard delay={0.05 * i} sx={{ p: 3 }}>
                  <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                    <Avatar sx={{ background: `linear-gradient(135deg, ${tokens.primary}, #9B5DFF)`, width: 40, height: 40 }}>
                      {m.name[0]}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={700}>{m.name}</Typography>
                      {m.email && <Typography variant="caption" sx={{ color: 'text.secondary' }}>{m.email}</Typography>}
                    </Box>
                    <IconButton size="small" onClick={() => removeMember(m.id)} sx={{ ml: 'auto !important', color: 'text.secondary' }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                  <Stack spacing={0.75}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Paid</Typography>
                      <Typography variant="caption" fontWeight={600} sx={{ color: tokens.secondary, fontFamily: '"JetBrains Mono"' }}>{fmt(paid)}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Owes</Typography>
                      <Typography variant="caption" fontWeight={600} sx={{ color: tokens.expense, fontFamily: '"JetBrains Mono"' }}>{fmt(owed)}</Typography>
                    </Stack>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', my: 0.5 }} />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="caption" fontWeight={600}>Net</Typography>
                      <Typography variant="caption" fontWeight={700} sx={{ color: net >= 0 ? tokens.secondary : tokens.expense, fontFamily: '"JetBrains Mono"' }}>
                        {net >= 0 ? '+' : ''}{fmt(net)}
                      </Typography>
                    </Stack>
                  </Stack>
                </GlassCard>
              </Grid>
            );
          })}
          {members.length === 0 && (
            <Grid item xs={12}>
              <GlassCard delay={0} sx={{ p: 6, textAlign: 'center' }}>
                <Typography sx={{ color: 'text.secondary' }}>Add members to this group to start splitting expenses.</Typography>
              </GlassCard>
            </Grid>
          )}
        </Grid>
      )}

      {/* Tab 2: Settle Up */}
      {tab === 2 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <GlassCard delay={0} sx={{ p: 3 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, fontFamily: '"Plus Jakarta Sans"' }}>
                Who Owes Whom
              </Typography>
              {settlements.length === 0 ? (
                <Typography variant="body2" sx={{ color: tokens.secondary, textAlign: 'center', py: 3 }}>
                  ✓ All settled up! No outstanding balances.
                </Typography>
              ) : (
                <Stack spacing={2}>
                  {settlements.map((s, i) => (
                    <GlassCard key={i} accent={tokens.expense} hover={false} animate delay={0.05 * i}
                      sx={{ p: 2.5, borderRadius: '14px' }}>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Avatar sx={{ width: 36, height: 36, background: alpha(tokens.expense, 0.2), fontSize: 13 }}>
                          {memberName(s.from)?.[0]}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" fontWeight={600}>{memberName(s.from)}</Typography>
                        </Box>
                        <Stack alignItems="center" spacing={0.25}>
                          <SwapHorizIcon sx={{ color: tokens.expense }} />
                          <Typography fontWeight={800} sx={{ color: tokens.expense, fontFamily: '"JetBrains Mono"', fontSize: 14 }}>
                            {fmt(s.amount)}
                          </Typography>
                        </Stack>
                        <Box sx={{ flex: 1, textAlign: 'right' }}>
                          <Typography variant="body2" fontWeight={600}>{memberName(s.to)}</Typography>
                        </Box>
                        <Avatar sx={{ width: 36, height: 36, background: alpha(tokens.secondary, 0.2), fontSize: 13 }}>
                          {memberName(s.to)?.[0]}
                        </Avatar>
                      </Stack>
                    </GlassCard>
                  ))}
                </Stack>
              )}
            </GlassCard>
          </Grid>
        </Grid>
      )}

      {/* Add Expense Dialog */}
      <Dialog open={expOpen} onClose={() => setExpOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 700 }}>Add Group Expense</DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField label="Description" fullWidth value={expForm.description}
                onChange={e => setExpForm(f => ({...f, description: e.target.value}))} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Amount (₹)" type="number" fullWidth value={expForm.amount}
                onChange={e => setExpForm(f => ({...f, amount: e.target.value}))} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Date" type="date" fullWidth value={expForm.date}
                onChange={e => setExpForm(f => ({...f, date: e.target.value}))} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={6}>
              <TextField select label="Category" fullWidth value={expForm.category}
                onChange={e => setExpForm(f => ({...f, category: e.target.value}))}>
                {EXPENSE_CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField select label="Paid By" fullWidth value={expForm.paid_by}
                onChange={e => setExpForm(f => ({...f, paid_by: e.target.value}))}>
                {members.map(m => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
          <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1.5, display: 'block' }}>
            Amount will be split equally among all {members.length} members.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setExpOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleAddExpense}
            disabled={!expForm.description || !expForm.amount || !expForm.paid_by}>
            Add Expense
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={memberOpen} onClose={() => setMemberOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 700 }}>Add Member</DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          <Stack spacing={2}>
            <TextField label="Name" fullWidth value={memberForm.name}
              onChange={e => setMemberForm(f => ({...f, name: e.target.value}))} />
            <TextField label="Email (optional)" type="email" fullWidth value={memberForm.email}
              onChange={e => setMemberForm(f => ({...f, email: e.target.value}))} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setMemberOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleAddMember} disabled={!memberForm.name}>Add Member</Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
