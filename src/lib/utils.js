import { tokens } from '../theme/theme';

// ── Currency ────────────────────────────────────────────────
export function fmt(amount, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency, maximumFractionDigits: 2,
  }).format(amount ?? 0);
}

export function fmtShort(amount) {
  if (Math.abs(amount) >= 1e7) return `₹${(amount / 1e7).toFixed(1)}Cr`;
  if (Math.abs(amount) >= 1e5) return `₹${(amount / 1e5).toFixed(1)}L`;
  if (Math.abs(amount) >= 1e3) return `₹${(amount / 1e3).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

// ── Dates ────────────────────────────────────────────────────
export function monthLabel(month, year) {
  return new Date(year, month - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
}

export function today() {
  return new Date().toISOString().split('T')[0];
}

export function currentMonth() {
  const d = new Date();
  return { month: d.getMonth() + 1, year: d.getFullYear() };
}

// ── Categories ───────────────────────────────────────────────
export const EXPENSE_CATEGORIES = [
  'Housing', 'Food & Dining', 'Transport', 'Entertainment',
  'Shopping', 'Health', 'Education', 'Utilities', 'Insurance',
  'Personal Care', 'Travel', 'Subscriptions', 'Gifts', 'Other',
];

export const INCOME_CATEGORIES = [
  'Salary', 'Freelance', 'Business', 'Investment Returns',
  'Rental Income', 'Bonus', 'Gift', 'Refund', 'Other',
];

export const SAVINGS_CATEGORIES = [
  'Emergency Fund', 'Vacation', 'Home', 'Car', 'Education',
  'Retirement', 'Wedding', 'Electronics', 'Other',
];

export const INVESTMENT_CATEGORIES = [
  'Stocks', 'Mutual Funds', 'Fixed Deposit', 'PPF', 'NPS',
  'Gold', 'Crypto', 'Real Estate', 'Bonds', 'Other',
];

export const CATEGORY_COLORS = {
  Housing: '#7C6DFF', 'Food & Dining': '#FF4D6D', Transport: '#60EFFF',
  Entertainment: '#FFB340', Shopping: '#00D4AA', Health: '#FF6B9D',
  Education: '#A78BFA', Utilities: '#34D399', Insurance: '#60A5FA',
  'Personal Care': '#F472B6', Travel: '#FBBF24', Subscriptions: '#818CF8',
  Gifts: '#FB7185', Other: '#94A3B8',
  Salary: '#00D4AA', Freelance: '#7C6DFF', Business: '#FFB340',
  Stocks: '#7C6DFF', 'Mutual Funds': '#00D4AA', 'Fixed Deposit': '#60EFFF',
};

export function categoryColor(cat) {
  return CATEGORY_COLORS[cat] || '#8888AA';
}

export function typeColor(type) {
  return {
    income:     tokens.secondary,
    expense:    tokens.expense,
    savings:    tokens.savings,
    investment: tokens.invest,
  }[type] || tokens.textMuted;
}

export function typeIcon(type) {
  return { income: '↑', expense: '↓', savings: '◎', investment: '◈' }[type] || '·';
}

// ── Group / Settlement ───────────────────────────────────────
/**
 * Given a list of expenses + splits, return minimal set of
 * transfer transactions so every balance is zero.
 */
export function calculateSettlements(expenses, members) {
  const balances = {};
  members.forEach(m => { balances[m.id] = 0; });

  expenses.forEach(exp => {
    balances[exp.paid_by] = (balances[exp.paid_by] || 0) + Number(exp.amount);
    (exp.splits || []).forEach(sp => {
      balances[sp.member_id] = (balances[sp.member_id] || 0) - Number(sp.amount);
    });
  });

  const debtors  = Object.entries(balances).filter(([, v]) => v < -0.01).map(([id, balance]) => ({ id, balance }));
  const creditors = Object.entries(balances).filter(([, v]) => v > 0.01).map(([id, balance]) => ({ id, balance }));

  const settlements = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(-debtors[i].balance, creditors[j].balance);
    if (amount > 0.01) {
      settlements.push({ from: debtors[i].id, to: creditors[j].id, amount: +amount.toFixed(2) });
    }
    debtors[i].balance  += amount;
    creditors[j].balance -= amount;
    if (Math.abs(debtors[i].balance)  < 0.01) i++;
    if (Math.abs(creditors[j].balance) < 0.01) j++;
  }
  return settlements;
}

/**
 * For housemates: equal-split earnings & expenses.
 * Returns per-member net position and who owes whom.
 */
export function calculateEqualSplit(earnings, totalExpenses, members) {
  const n = members.length;
  if (n === 0) return { perMember: [], settlements: [] };

  const totalEarnings = earnings.reduce((s, e) => s + Number(e.amount), 0);
  const fairEarningsShare = totalEarnings / n;
  const fairExpenseShare  = totalExpenses  / n;

  const perMember = members.map(m => {
    const earned = earnings
      .filter(e => e.member_id === m.id)
      .reduce((s, e) => s + Number(e.amount), 0);
    // positive = surplus (contributed more than fair share)
    const earningDiff  = earned - fairEarningsShare;
    const expenseDiff  = fairExpenseShare; // each owes this
    return { member: m, earned, fairShare: fairEarningsShare, net: earningDiff - expenseDiff };
  });

  // Settlements: who owes who to equalise
  const debtors  = perMember.filter(p => p.net < -0.01).map(p => ({ id: p.member.id, name: p.member.name, balance: p.net }));
  const creditors = perMember.filter(p => p.net > 0.01).map(p => ({ id: p.member.id, name: p.member.name, balance: p.net }));

  const settlements = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(-debtors[i].balance, creditors[j].balance);
    if (amount > 0.01) {
      settlements.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: +amount.toFixed(2),
      });
    }
    debtors[i].balance  += amount;
    creditors[j].balance -= amount;
    if (Math.abs(debtors[i].balance) < 0.01) i++;
    if (Math.abs(creditors[j].balance) < 0.01) j++;
  }

  return { perMember, settlements, totalEarnings, fairEarningsShare, totalExpenses, fairExpenseShare };
}

// ── Next due date for recurring ──────────────────────────────
export function nextDueDate(dueDay, interval = 'monthly') {
  const now = new Date();
  let d;
  if (interval === 'monthly') {
    d = new Date(now.getFullYear(), now.getMonth(), dueDay);
    if (d <= now) d = new Date(now.getFullYear(), now.getMonth() + 1, dueDay);
  } else if (interval === 'weekly') {
    d = new Date(now);
    d.setDate(now.getDate() + ((dueDay - now.getDay() + 7) % 7 || 7));
  } else if (interval === 'yearly') {
    d = new Date(now.getFullYear(), dueDay - 1, 1);
    if (d <= now) d = new Date(now.getFullYear() + 1, dueDay - 1, 1);
  }
  return d.toISOString().split('T')[0];
}

export function daysUntil(dateStr) {
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / 86400000);
}

// ── Percentage helper ─────────────────────────────────────────
export function pct(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}
