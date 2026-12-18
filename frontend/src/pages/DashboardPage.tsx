import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Container, Stack, Typography } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { getTasks, createTask, updateTask, deleteTask } from "../api/tasks.api";
import type { Task } from "../types/auth.types";
import type { TaskInput } from "../schemas/auth.schemas";
import TaskForm from "../components/TaskForm";
import TaskItem from "../components/TaskItem";
import EditTaskDialog from "../components/EditDialog";
import ConfirmDialog from "../components/ConfirmDialog";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch((err) => {
        console.error(err);
        setError("Failed to fetch tasks");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (data: TaskInput) => {
    setError(null);
    try {
      const created = await createTask(data);
      setTasks((current) => [created, ...current]);
    } catch {
      setError("Could not add the task. Please try again.");
    }
  };

  const handleToggle = async (task: Task) => {
    setError(null);
    try {
      const updated = await updateTask(task.id, { completed: !task.completed });
      setTasks((current) =>
        current.map((t) => (t.id === updated.id ? updated : t)),
      );
    } catch {
      setError("Could not update the task. Please try again.");
    }
  };

  const handleSave = async (id: number, data: TaskInput) => {
    const updated = await updateTask(id, data);
    setTasks((current) => current.map((t) => (t.id === updated.id ? updated : t)));
    setEditingTask(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteTask(deletingTask.id);
      setTasks((current) => current.filter((t) => t.id !== deletingTask.id));
    } catch {
      setError('Could not delete the task. Please try again.');
    } finally {
      setDeleting(false);
      setDeletingTask(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/signin");
  };

  return (
    <Container maxWidth="md" sx={{ pb: 6 }}>
      <Box
        sx={{
          mt: 6,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h5" component="h1">
          Welcome, {user?.fullName}
        </Typography>
        <Button variant="outlined" onClick={handleLogout}>
          Log out
        </Button>
      </Box>

      <Box sx={{ mt: 4 }}>
        <TaskForm onSubmit={handleAdd} />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mt: 4 }}>
        {loading ? (
          <CircularProgress />
        ) : tasks.length === 0 ? (
          <Typography color="text.secondary">
            No tasks yet. Add your first one above.
          </Typography>
        ) : (
          <Stack spacing={1.5}>
            {tasks.map((task) => (
              <TaskItem key={task.id} task={task} onToggle={handleToggle} onEdit={setEditingTask} onDelete={setDeletingTask} />
            ))}
          </Stack>
        )}
      </Box>
      <EditTaskDialog
        task={editingTask}
        onSave={handleSave}
        onClose={() => setEditingTask(null)}
      />
      <ConfirmDialog
        open={!!deletingTask}
        title="Delete task" 
        message={`Are you sure you want to delete the task "${deletingTask?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </Container>
  );
}
