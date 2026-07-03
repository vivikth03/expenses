import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { nextDueDate } from '../lib/utils';

export const useFinanceStore = create((set, get) => ({
  transactions: [],
  budgets:      [],
  recurring:    [],
  loading:      false,
  error:        null,

  // ── Transactions ─────────────────────────────────────────
  fetchTransactions: async (filters = {}) => {
    set({ loading: true });
    let q = supabase.from('transactions').select('*').order('date', { ascending: false });
    if (filters.type)  q = q.eq('type', filters.type);
    if (filters.month) q = q.gte('date', `${filters.year}-${String(filters.month).padStart(2,'0')}-01`)
                            .lte('date', `${filters.year}-${String(filters.month).padStart(2,'0')}-31`);
    const { data, error } = await q.limit(500);
    set({ transactions: data || [], loading: false, error });
  },

  addTransaction: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('transactions')
      .insert({ ...payload, user_id: user.id })
      .select().single();
    if (error) throw error;
    set(s => ({ transactions: [data, ...s.transactions] }));
    return data;
  },

  updateTransaction: async (id, updates) => {
    const { data, error } = await supabase.from('transactions')
      .update(updates).eq('id', id).select().single();
    if (error) throw error;
    set(s => ({ transactions: s.transactions.map(t => t.id === id ? data : t) }));
    return data;
  },

  deleteTransaction: async (id) => {
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) throw error;
    set(s => ({ transactions: s.transactions.filter(t => t.id !== id) }));
  },

  // ── Budgets ──────────────────────────────────────────────
  fetchBudgets: async (month, year) => {
    const { data, error } = await supabase.from('budgets')
      .select('*').eq('month', month).eq('year', year);
    set({ budgets: data || [], error });
  },

  upsertBudget: async (category, amount, month, year) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('budgets')
      .upsert({ user_id: user.id, category, amount, month, year },
               { onConflict: 'user_id,category,month,year' })
      .select().single();
    if (error) throw error;
    set(s => {
      const idx = s.budgets.findIndex(b => b.category === category && b.month === month && b.year === year);
      const next = [...s.budgets];
      idx >= 0 ? next[idx] = data : next.push(data);
      return { budgets: next };
    });
  },

  deleteBudget: async (id) => {
    const { error } = await supabase.from('budgets').delete().eq('id', id);
    if (error) throw error;
    set(s => ({ budgets: s.budgets.filter(b => b.id !== id) }));
  },

  // ── Recurring Bills ───────────────────────────────────────
  fetchRecurring: async () => {
    const { data, error } = await supabase.from('recurring_bills')
      .select('*').order('due_day');
    set({ recurring: data || [], error });
  },

  addRecurring: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    const next = nextDueDate(payload.due_day, payload.interval);
    const { data, error } = await supabase.from('recurring_bills')
      .insert({ ...payload, user_id: user.id, next_due: next })
      .select().single();
    if (error) throw error;
    set(s => ({ recurring: [...s.recurring, data] }));
    return data;
  },

  updateRecurring: async (id, updates) => {
    const { data, error } = await supabase.from('recurring_bills')
      .update(updates).eq('id', id).select().single();
    if (error) throw error;
    set(s => ({ recurring: s.recurring.map(r => r.id === id ? data : r) }));
  },

  deleteRecurring: async (id) => {
    const { error } = await supabase.from('recurring_bills').delete().eq('id', id);
    if (error) throw error;
    set(s => ({ recurring: s.recurring.filter(r => r.id !== id) }));
  },

  // Auto-process due recurring bills → create transactions
  processRecurring: async () => {
    const { recurring } = get();
    const today = new Date().toISOString().split('T')[0];
    const due = recurring.filter(r => r.is_active && r.next_due && r.next_due <= today);
    for (const bill of due) {
      await get().addTransaction({
        type:         bill.bill_type,
        amount:       bill.amount,
        category:     bill.category,
        description:  bill.name,
        date:         today,
        is_recurring: true,
        recurring_id: bill.id,
      });
      const next = nextDueDate(bill.due_day, bill.interval);
      await get().updateRecurring(bill.id, { last_processed: today, next_due: next });
    }
    return due.length;
  },

  // ── Derived helpers ────────────────────────────────────────
  getTotals: (type, transactions) => {
    const list = transactions || get().transactions;
    return list.filter(t => t.type === type).reduce((s, t) => s + Number(t.amount), 0);
  },

  getByCategory: (type) => {
    const list = get().transactions.filter(t => t.type === type);
    const map  = {};
    list.forEach(t => { map[t.category] = (map[t.category] || 0) + Number(t.amount); });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  },

  getMonthlyTrend: (months = 6) => {
    const now   = new Date();
    const result = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const label = d.toLocaleString('default', { month: 'short' });
      const ts = get().transactions.filter(t => {
        const td = new Date(t.date);
        return td.getMonth() + 1 === m && td.getFullYear() === y;
      });
      result.push({
        label,
        income:     ts.filter(t => t.type === 'income').reduce((s,t) => s+Number(t.amount), 0),
        expense:    ts.filter(t => t.type === 'expense').reduce((s,t) => s+Number(t.amount), 0),
        savings:    ts.filter(t => t.type === 'savings').reduce((s,t) => s+Number(t.amount), 0),
        investment: ts.filter(t => t.type === 'investment').reduce((s,t) => s+Number(t.amount), 0),
      });
    }
    return result;
  },
}));
