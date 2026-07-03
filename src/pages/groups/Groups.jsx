import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid, Button, Typography, Stack, Box, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import GroupsIcon from '@mui/icons-material/Groups';
import FamilyRestroomIcon from '@mui/icons-material/FamilyRestroom';
import PeopleIcon from '@mui/icons-material/People';
import FlightIcon from '@mui/icons-material/Flight';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import HomeIcon from '@mui/icons-material/Home';
import DeleteIcon from '@mui/icons-material/Delete';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Layout from '../../components/layout/Layout';
import GlassCard from '../../components/common/GlassCard';
import { useGroupStore } from '../../store/groupStore';
import { tokens } from '../../theme/theme';
import { alpha } from '@mui/material/styles';

const GROUP_TYPES = [
  { value: 'family',    label: 'Family',    icon: FamilyRestroomIcon, color: '#FF6B9D' },
  { value: 'friends',   label: 'Friends',   icon: PeopleIcon,         color: '#7C6DFF' },
  { value: 'trip',      label: 'Trip',      icon: FlightIcon,         color: '#FFB340' },
  { value: 'office',    label: 'Office',    icon: BusinessCenterIcon, color: '#60EFFF' },
  { value: 'housemates',label: 'Housemates',icon: HomeIcon,           color: '#00D4AA' },
];

function typeInfo(type) {
  return GROUP_TYPES.find(t => t.value === type) || GROUP_TYPES[0];
}

export default function Groups() {
  const navigate = useNavigate();
  const { groups, fetchGroups, createGroup, deleteGroup } = useGroupStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'friends', description: '' });

  useEffect(() => { fetchGroups(); }, []);

  const handleCreate = async () => {
    await createGroup(form);
    setOpen(false); setForm({ name: '', type: 'friends', description: '' });
    fetchGroups();
  };

  return (
    <Layout
      title="Groups"
      subtitle="Split costs with the people in your life"
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          New Group
        </Button>
      }
    >
      <Grid container spacing={2.5}>
        {/* Type picker intro cards */}
        <Grid item xs={12}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {GROUP_TYPES.map(t => (
              <GlassCard key={t.value} accent={t.color} hover animate={false}
                onClick={() => { setForm(f => ({...f, type: t.value})); setOpen(true); }}
                sx={{ px: 2, py: 1.5, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1 }}>
                <t.icon sx={{ color: t.color, fontSize: 18 }} />
                <Typography variant="body2" fontWeight={600}>{t.label}</Typography>
              </GlassCard>
            ))}
          </Stack>
        </Grid>

        {/* Groups list */}
        {groups.length === 0 && (
          <Grid item xs={12}>
            <GlassCard delay={0.1} sx={{ p: 6, textAlign: 'center' }}>
              <GroupsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                Create your first group to start splitting costs.
              </Typography>
            </GlassCard>
          </Grid>
        )}

        {groups.map((g, i) => {
          const info = typeInfo(g.type);
          const Icon = info.icon;
          return (
            <Grid item xs={12} sm={6} md={4} key={g.id}>
              <GlassCard accent={info.color} delay={0.05 * i} hover
                onClick={() => navigate(`/groups/${g.id}`)}
                sx={{ p: 3, cursor: 'pointer' }}>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
                  <Box sx={{
                    width: 44, height: 44, borderRadius: '14px', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    background: alpha(info.color, 0.15), mb: 2,
                  }}>
                    <Icon sx={{ color: info.color, fontSize: 22 }} />
                  </Box>
                  <Stack direction="row" spacing={0.5}>
                    <IconButton size="small"
                      onClick={e => { e.stopPropagation(); if(confirm('Delete group?')) deleteGroup(g.id); }}
                      sx={{ color: 'text.secondary', '&:hover': { color: tokens.expense } }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                    <ChevronRightIcon sx={{ color: 'text.secondary', mt: 0.5 }} />
                  </Stack>
                </Stack>
                <Typography variant="h6" fontWeight={700} sx={{ fontFamily: '"Plus Jakarta Sans"', mb: 0.5 }}>
                  {g.name}
                </Typography>
                {g.description && (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>{g.description}</Typography>
                )}
                <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                  <Chip label={g.type} size="small"
                    sx={{ background: alpha(info.color, 0.12), color: info.color, fontWeight: 600 }} />
                  <Chip label={`${g.group_members?.[0]?.count ?? 0} members`} size="small"
                    sx={{ background: 'rgba(255,255,255,0.06)', color: 'text.secondary' }} />
                </Stack>
              </GlassCard>
            </Grid>
          );
        })}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Plus Jakarta Sans"', fontWeight: 700 }}>Create New Group</DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          <Stack spacing={2}>
            <TextField label="Group Name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} fullWidth />
            <TextField select label="Group Type" value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))} fullWidth>
              {GROUP_TYPES.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
            </TextField>
            <TextField label="Description (optional)" value={form.description}
              onChange={e => setForm(f => ({...f, description: e.target.value}))} fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!form.name}>Create Group</Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
