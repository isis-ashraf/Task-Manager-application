import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField,
} from '@mui/material';
import { taskSchema, type TaskInput } from '../schemas/auth.schemas';
import type { Task } from '../types/auth.types';

interface Props {
  task: Task | null;
  onClose: () => void;
  onSave: (id: number, data: TaskInput) => Promise<void>;
}

export default function EditTaskDialog({ task, onClose, onSave }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskInput>({ resolver: zodResolver(taskSchema) });

  useEffect(() => {
    if (task) {
      reset({ title: task.title, description: task.description ?? '' });
      setServerError(null);
    }
  }, [task, reset]);

  const submit = async (data: TaskInput) => {
    if (!task) return;
    setServerError(null);
    try {
      await onSave(task.id, data);
    } catch {
      setServerError('Could not save changes. Please try again.');
    }
  };

  return (
    <Dialog open={!!task} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit(submit)} noValidate>
        <DialogTitle>Edit task</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {serverError && <Alert severity="error">{serverError}</Alert>}
            <TextField
              label="Title"
              {...register('title')}
              error={!!errors.title}
              helperText={errors.title?.message}
            />
            <TextField
              label="Description"
              multiline
              minRows={2}
              {...register('description')}
              error={!!errors.description}
              helperText={errors.description?.message}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}