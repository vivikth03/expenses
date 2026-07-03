import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export const useGroupStore = create((set, get) => ({
  groups:   [],
  current:  null,   // { group, members, expenses, earnings }
  loading:  false,

  fetchGroups: async () => {
    set({ loading: true });
    const { data, error } = await supabase.from('groups')
      .select('*, group_members(count)')
      .order('created_at', { ascending: false });
    set({ groups: data || [], loading: false });
    if (error) console.error(error);
  },

  createGroup: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data: group, error } = await supabase.from('groups')
      .insert({ ...payload, created_by: user.id }).select().single();
    if (error) throw error;

    // Add creator as first member
    const { data: profile } = await supabase.from('profiles')
      .select('full_name, email').eq('id', user.id).single();
    await supabase.from('group_members').insert({
      group_id: group.id, user_id: user.id,
      name: profile?.full_name || 'You', email: profile?.email,
    });

    set(s => ({ groups: [group, ...s.groups] }));
    return group;
  },

  deleteGroup: async (id) => {
    const { error } = await supabase.from('groups').delete().eq('id', id);
    if (error) throw error;
    set(s => ({ groups: s.groups.filter(g => g.id !== id) }));
  },

  // ── Load full group detail ────────────────────────────────
  loadGroup: async (id) => {
    set({ loading: true });
    const [{ data: group }, { data: members }, { data: expenses }, { data: earnings }] =
      await Promise.all([
        supabase.from('groups').select('*').eq('id', id).single(),
        supabase.from('group_members').select('*').eq('group_id', id),
        supabase.from('group_expenses')
          .select('*, splits:group_expense_splits(*)')
          .eq('group_id', id).order('date', { ascending: false }),
        supabase.from('group_earnings').select('*').eq('group_id', id),
      ]);
    set({ current: { group, members: members||[], expenses: expenses||[], earnings: earnings||[] }, loading: false });
  },

  // ── Members ───────────────────────────────────────────────
  addMember: async (groupId, { name, email, userId = null }) => {
    const { data, error } = await supabase.from('group_members')
      .insert({ group_id: groupId, name, email, user_id: userId, is_external: !userId })
      .select().single();
    if (error) throw error;
    set(s => s.current ? { current: { ...s.current, members: [...s.current.members, data] } } : s);
    return data;
  },

  removeMember: async (memberId) => {
    const { error } = await supabase.from('group_members').delete().eq('id', memberId);
    if (error) throw error;
    set(s => s.current
      ? { current: { ...s.current, members: s.current.members.filter(m => m.id !== memberId) } }
      : s);
  },

  // ── Expenses ──────────────────────────────────────────────
  addExpense: async (groupId, payload, splits) => {
    const { data: expense, error } = await supabase.from('group_expenses')
      .insert({ ...payload, group_id: groupId }).select().single();
    if (error) throw error;

    const splitRows = splits.map(s => ({ expense_id: expense.id, member_id: s.member_id, amount: s.amount }));
    const { data: splitData } = await supabase.from('group_expense_splits')
      .insert(splitRows).select();

    const full = { ...expense, splits: splitData || [] };
    set(s => s.current
      ? { current: { ...s.current, expenses: [full, ...s.current.expenses] } }
      : s);
    return full;
  },

  deleteExpense: async (expenseId) => {
    const { error } = await supabase.from('group_expenses').delete().eq('id', expenseId);
    if (error) throw error;
    set(s => s.current
      ? { current: { ...s.current, expenses: s.current.expenses.filter(e => e.id !== expenseId) } }
      : s);
  },

  settleExpense: async (splitId) => {
    const { error } = await supabase.from('group_expense_splits')
      .update({ is_settled: true, settled_at: new Date().toISOString() }).eq('id', splitId);
    if (error) throw error;
    set(s => {
      if (!s.current) return s;
      const expenses = s.current.expenses.map(e => ({
        ...e,
        splits: e.splits.map(sp => sp.id === splitId ? { ...sp, is_settled: true } : sp),
      }));
      return { current: { ...s.current, expenses } };
    });
  },

  // ── Earnings ──────────────────────────────────────────────
  addEarning: async (groupId, memberId, amount, description, date) => {
    const { data, error } = await supabase.from('group_earnings')
      .insert({ group_id: groupId, member_id: memberId, amount, description, date })
      .select().single();
    if (error) throw error;
    set(s => s.current
      ? { current: { ...s.current, earnings: [...s.current.earnings, data] } }
      : s);
    return data;
  },

  deleteEarning: async (id) => {
    const { error } = await supabase.from('group_earnings').delete().eq('id', id);
    if (error) throw error;
    set(s => s.current
      ? { current: { ...s.current, earnings: s.current.earnings.filter(e => e.id !== id) } }
      : s);
  },
}));
