import { Button, Card, Input, Select, Text, Title1, Title2 } from '@fluentui/react-components';
import { Search24Regular } from '@fluentui/react-icons';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Shell } from '../components/Shell';

type Mentor = {
  id: string;
  displayName: string;
  skill?: string;
  skills: { name: string; category: string | null }[];
  city: string;
  country: string;
  bio: string;
};

export default function MentorDiscovery() {
  const [search, setSearch] = useState('');
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestMessage, setRequestMessage] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<Mentor[]>('/mentors')
      .then((data) => {
        if (active) setMentors(data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load mentors');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function requestMentorship(mentorId: string) {
    setRequestMessage('');
    try {
      await apiRequest('/mentorship-requests', {
        method: 'POST',
        body: JSON.stringify({
          mentorId,
          requestMessage: 'I would like to discuss my learning and career goals.',
        }),
      });
      setRequestMessage('Mentorship request sent.');
    } catch (requestError) {
      setRequestMessage(requestError instanceof Error ? requestError.message : 'Could not send request');
    }
  }

  return <Shell><section className="page">
    <div className="pageHeading"><div><Text className="eyebrow">MENTOR DIRECTORY</Text><Title1>Find the right mentor</Title1></div></div>
    <div className="filters"><Input contentBefore={<Search24Regular />} value={search} onChange={(_, d) => setSearch(d.value)} placeholder="Search by name or skill"/><Select><option>All expertise</option><option>Engineering</option><option>Product</option><option>Data</option></Select><Select><option>All locations</option><option>Africa</option><option>International</option></Select></div>
    {error && <Text role="alert" className="formError">{error}</Text>}
    {requestMessage && <Text role="status">{requestMessage}</Text>}
    {loading ? <Text>Loading mentors…</Text> : <div className="cardGrid">{mentors.filter(m => `${m.displayName} ${m.skills.map(skill => skill.name).join(' ')}`.toLowerCase().includes(search.toLowerCase())).map(m => <Card className="mentorCard" key={m.id}><div className="avatar">{m.displayName.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()}</div><Title2>{m.displayName}</Title2><Text weight="semibold">{m.skills.map(skill => skill.name).join(', ') || m.skill || 'Mentor'}</Text><Text size={200}>{[m.city, m.country].filter(Boolean).join(', ')}</Text><Text>{m.bio}</Text><Button appearance="primary" onClick={() => void requestMentorship(m.id)}>Request mentorship</Button></Card>)}</div>}
  </section></Shell>;
}
