import { Button, Card, Input, Select, Text, Title1, Title2 } from '@fluentui/react-components';
import { ArrowRight24Regular } from '@fluentui/react-icons';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Shell } from '../components/Shell';

type CatalogueItem = {
  id: string;
  title: string;
  category: string;
  description?: string;
  url: string;
};

function safeExternalUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export default function Catalogue({ type }: { type: 'resources' | 'opportunities' }) {
  const [items, setItems] = useState<CatalogueItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<(Omit<CatalogueItem, 'url'> & { url?: string; link?: string })[]>(
      type === 'resources' ? '/resources' : '/opportunities',
    )
      .then(data => {
        if (active) {
          setItems(data.map((item) => ({
            ...item,
            url: item.url ?? item.link ?? '',
          })));
        }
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

  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  const filtered = items.filter((item) => {
    const matchesSearch = `${item.title} ${item.category} ${item.description ?? ''}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    return matchesSearch && (!category || item.category === category);
  });

  return (
    <Shell>
      <section className="page">
        <div className="pageHeading">
          <Title1>{type === 'resources' ? 'Learning resources' : 'Opportunities'}</Title1>
        </div>
        <div className="filters">
          <Input
            aria-label={`Search ${type}`}
            value={search}
            onChange={(_, data) => setSearch(data.value)}
            placeholder={`Search ${type}`}
          />
          <Select
            aria-label={`Filter ${type} by category`}
            value={category}
            onChange={(_, data) => setCategory(data.value)}
          >
            <option value="">All categories</option>
            {categories.map((option) => <option key={option} value={option}>{option}</option>)}
          </Select>
        </div>
        {error && <Text role="alert" className="formError">{error}</Text>}
        {loading ? <Text role="status">Loading {type}…</Text> : filtered.length ? (
          <div className="cardGrid">
            {filtered.map((item) => {
              const href = safeExternalUrl(item.url);
              return (
                <Card className="contentCard" key={item.id}>
                  <Text className="eyebrow">{item.category}</Text>
                  <Title2>{item.title}</Title2>
                  <Text>{item.description}</Text>
                  {href ? (
                    <Button
                      as="a"
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      appearance="subtle"
                    >
                      View details <ArrowRight24Regular />
                    </Button>
                  ) : <Text>Link unavailable.</Text>}
                </Card>
              );
            })}
          </div>
        ) : <Text role="status">No {type} match your search and filters.</Text>}
      </section>
    </Shell>
  );
}
