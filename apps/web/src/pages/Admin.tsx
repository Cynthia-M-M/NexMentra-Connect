import { Card, Text, Title1 } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Shell } from '../components/Shell';

export default function Admin() {
  const [summary, setSummary] = useState<{ users: number; mentors: number; pendingRequests: number } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    apiRequest<{ users: number; mentors: number; pendingRequests: number }>('/admin/summary')
      .then(setSummary)
      .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : 'Could not load administration data'));
  }, []);
  return <Shell><section className="page"><div className="pageHeading"><Title1>Administration</Title1></div>{error && <Text role="alert" className="formError">{error}</Text>}<div className="stats"><Card><Text weight="semibold">{summary?.users ?? '—'}</Text><Text>Users</Text></Card><Card><Text weight="semibold">{summary?.mentors ?? '—'}</Text><Text>Mentors</Text></Card><Card><Text weight="semibold">{summary?.pendingRequests ?? '—'}</Text><Text>Pending requests</Text></Card></div></section></Shell>;
}
