import { Button, Card, Input, Select, Text, Title2 } from '@fluentui/react-components';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { accessTokenStorageKey, apiRequest } from '../api';
import { Shell } from '../components/Shell';
import type { Role } from '../types';

type AuthResponse = {
  accessToken: string;
  user: { id: string; email: string; role: Role; displayName: string };
};

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('LEARNER');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await apiRequest<AuthResponse>(
        mode === 'login' ? '/auth/login' : '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(
            mode === 'login'
              ? { email, password }
              : { email, password, displayName, role },
          ),
        },
      );
      localStorage.setItem(accessTokenStorageKey, response.accessToken);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Sign-in failed');
    } finally {
      setSubmitting(false);
    }
  }

  return <Shell><section className="authWrap"><Card className="authCard">
    <Title2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</Title2>
    <form className="authForm" onSubmit={submit}>
      {mode === 'register' && <label>Full name<Input required value={displayName} onChange={(_, data) => setDisplayName(data.value)} placeholder="Amina Yusuf" /></label>}
      <label>Email<Input required type="email" value={email} onChange={(_, data) => setEmail(data.value)} placeholder="you@example.com" /></label>
      <label>Password<Input required type="password" minLength={8} value={password} onChange={(_, data) => setPassword(data.value)} placeholder="Minimum 8 characters" /></label>
      {mode === 'register' && <label>I want to join as<Select value={role} onChange={(_, data) => setRole(data.value as Role)}><option value="LEARNER">LEARNER</option><option value="MENTOR">MENTOR</option></Select></label>}
      {error && <Text role="alert" className="formError">{error}</Text>}
      <Button type="submit" disabled={submitting} appearance="primary">{submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</Button>
    </form>
    {mode === 'login' && <Button appearance="subtle" onClick={() => navigate('/password-recovery')}>Forgot password?</Button>}
  </Card></section></Shell>;
}
