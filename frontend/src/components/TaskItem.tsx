import { Button, Checkbox, Paper, Stack, Typography } from '@mui/material';
import type { Task } from '../types/auth.types';

interface Props {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export default function TaskItem({ task, onToggle, onEdit, onDelete }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
        <Checkbox
          checked={task.completed}
          onChange={() => onToggle(task)}
          slotProps={{ input: { 'aria-label': `Mark "${task.title}" as complete` } }}
        />
        <div>
          <Typography
            sx={{ textDecoration: task.completed ? 'line-through' : 'none' }}
          >
            {task.title}
          </Typography>
          {task.description && (
            <Typography variant="body2" color="text.secondary">
              {task.description}
            </Typography>
          )}
        </div>
        <Button size="small" onClick={() => onEdit(task)}>Edit</Button>
        <Button size="small" color="error" onClick={() => onDelete(task)}>Delete</Button>
      </Stack>
    </Paper>
  );
}