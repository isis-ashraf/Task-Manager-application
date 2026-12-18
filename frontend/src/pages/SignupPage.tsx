import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { Alert, Box, Button, Container, Link, TextField, Typography } from '@mui/material';
import { signupSchema, type SignupInput } from '../schemas/auth.schemas';
import { signup } from '../api/auth.api';
import { useNavigate, Link as RouterLink } from 'react-router-dom';

export default function SignupPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

  const onSubmit = async (data: SignupInput) => {
    setServerError(null);
    try {
      await signup(data);
      navigate('/signin');
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 409) {
        setError('email', { message: 'Email already in use' });
      } else {
        setServerError('Something went wrong. Please try again.');
      }
    }
  };

  return (
    <Container maxWidth="xs">
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        sx={{ mt: 8, display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <Typography variant="h5" component="h1">
          Create your account
        </Typography>

        {/* {success && <Alert severity="success">Account created! Sign in is coming next.</Alert>} */}
        {serverError && <Alert severity="error">{serverError}</Alert>}

        <TextField
          label="Email"
          type="email"
          {...register('email')}
          error={!!errors.email}
          helperText={errors.email?.message}
        />
        <TextField
          label="Full name"
          {...register('fullName')}
          error={!!errors.fullName}
          helperText={errors.fullName?.message}
        />
        <TextField
          label="Password"
          type="password"
          {...register('password')}
          error={!!errors.password}
          helperText={errors.password?.message}
        />

        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Sign up'}
        </Button>
      </Box>

      <Typography variant="body2">
        <br></br>
        Already have an account?{' '}
        <Link component={RouterLink} to="/signin">
            Sign in
        </Link>
      </Typography>
    </Container>
    
  );
}