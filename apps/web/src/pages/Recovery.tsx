import { Button, Card, Input, Text, Title2 } from '@fluentui/react-components';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { apiRequest } from '../api';
import { Shell } from '../components/Shell';

export default function Recovery() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function requestRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const response = await apiRequest<{ message: string }>('/auth/password-recovery', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Password recovery is not available');
    }
  }
  return <Shell><section className="authWrap"><Card className="authCard"><Title2>Password recovery</Title2><form className="authForm" onSubmit={requestRecovery}><label>Email<Input required type="email" value={email} onChange={(_, data) => setEmail(data.value)} /></label><Button type="submit" appearance="primary">Request recovery</Button></form>{message && <Text role="status">{message}</Text>}{error && <Text role="alert" className="formError">{error}</Text>}</Card></section></Shell>;
}
