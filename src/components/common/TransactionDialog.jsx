import { useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Grid, Switch, FormControlLabel, Stack, Typography,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { today, EXPENSE_CATEGORIES, INCOME_CATEGORIES, SAVINGS_CATEGORIES, INVESTMENT_CATEGORIES } from '../../lib/utils';

const CATEGORIES = {
  expense:    EXPENSE_CATEGORIES,
  income:     INCOME_CATEGORIES,
  savings:    SAVINGS_CATEGORIES,
  investment: INVESTMENT_CATEGORIES,
};

export default function TransactionDialog({ open, onClose, onSave, type, initial }) {
  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: {
      amount:       '',
      category:     '',
      description:  '',
      date:         today(),
      is_recurring: false,
    },
  });

  useEffect(() => {
    if (open) reset(initial || { amount: '', category: '', description: '', date: today(), is_recurring: false });
  }, [open, initial, reset]);

  const onSubmit = (values) => {
    onSave({ ...values, type, amount: Number(values.amount) });
    onClose();
  };

  const cats = CATEGORIES[type] || EXPENSE_CATEGORIES;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700 }}>
        {initial?.id ? 'Edit' : 'Add'} {type?.charAt(0).toUpperCase() + type?.slice(1)}
      </DialogTitle>
      <DialogContent sx={{ pt: '16px !important' }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Controller name="amount" control={control} rules={{ required: true, min: 0.01 }}
              render={({ field, fieldState }) => (
                <TextField {...field} label="Amount (₹)" type="number" fullWidth
                  error={!!fieldState.error} helperText={fieldState.error && 'Enter a valid amount'} />
              )} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller name="date" control={control} rules={{ required: true }}
              render={({ field }) => (
                <TextField {...field} label="Date" type="date" fullWidth InputLabelProps={{ shrink: true }} />
              )} />
          </Grid>
          <Grid item xs={12}>
            <Controller name="category" control={control} rules={{ required: true }}
              render={({ field, fieldState }) => (
                <TextField {...field} select label="Category" fullWidth
                  error={!!fieldState.error} helperText={fieldState.error && 'Select a category'}>
                  {cats.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
              )} />
          </Grid>
          <Grid item xs={12}>
            <Controller name="description" control={control}
              render={({ field }) => (
                <TextField {...field} label="Note (optional)" fullWidth multiline rows={2} />
              )} />
          </Grid>
          <Grid item xs={12}>
            <Controller name="is_recurring" control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch {...field} checked={field.value} />}
                  label={<Typography variant="body2">Mark as recurring</Typography>}
                />
              )} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} sx={{ color: 'text.secondary' }}>Cancel</Button>
        <Button onClick={handleSubmit(onSubmit)} variant="contained">
          {initial?.id ? 'Save Changes' : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
