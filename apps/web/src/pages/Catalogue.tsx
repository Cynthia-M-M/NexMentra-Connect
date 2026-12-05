import { Button, Card, Input, Select, Text, Title1, Title2 } from '@fluentui/react-components';
import { ArrowRight24Regular } from '@fluentui/react-icons';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Shell } from '../components/Shell';

export default function Catalogue({ type }: { type: 'resources' | 'opportunities' }) {
  const [items, setItems] = useState<{ id: string; title: string; category: string; description?: string }[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<{ id: string; title: string; category: string; description?: string }[]>(
      type === 'resources' ? '/resources' : '/opportunities',
    )
      .then(data => {
        if (active) setItems(data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : `Could not load ${type}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [type]);

  const filtered = items.filter(item =>
    `${item.title} ${item.category} ${item.description ?? ''}`.toLowerCase().includes(search.toLowerCase()),
  );
  return <Shell><section className="page"><div className="pageHeading"><Title1>{type === 'resources' ? 'Learning resources' : 'Opportunities'}</Title1></div><div className="filters"><Input value={search} onChange={(_, data) => setSearch(data.value)} placeholder={`Search ${type}`} /><Select><option>All categories</option></Select></div>{error && <Text role="alert" className="formError">{error}</Text>}{loading ? <Text>Loading {type}…</Text> : <div className="cardGrid">{filtered.map(item => <Card className="contentCard" key={item.id}><Text className="eyebrow">{item.category}</Text><Title2>{item.title}</Title2><Text>{item.description}</Text><Button appearance="subtle">View details <ArrowRight24Regular /></Button></Card>)}</div>}</section></Shell>;
}
