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
  const [expertise, setExpertise] = useState('');
  const [country, setCountry] = useState('');
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const expertiseOptions = [...new Set(mentors.flatMap((mentor) =>
    mentor.skills.map((skill) => skill.category).filter((category): category is string => Boolean(category)),
  ))].sort((a, b) => a.localeCompare(b));
  const countryOptions = [...new Set(mentors.map((mentor) => mentor.country).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  const filteredMentors = mentors.filter((mentor) => {
    const matchesSearch = `${mentor.displayName} ${mentor.skills.map((skill) => skill.name).join(' ')}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesExpertise = !expertise || mentor.skills.some((skill) => skill.category === expertise);
    const matchesCountry = !country || mentor.country === country;
    return matchesSearch && matchesExpertise && matchesCountry;
  });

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
    <div className="filters">
      <Input
        aria-label="Search mentors by name or skill"
        contentBefore={<Search24Regular />}
        value={search}
        onChange={(_, data) => setSearch(data.value)}
        placeholder="Search by name or skill"
      />
      <Select
        aria-label="Filter mentors by expertise"
        value={expertise}
        onChange={(_, data) => setExpertise(data.value)}
      >
        <option value="">All expertise</option>
        {expertiseOptions.map((option) => <option key={option} value={option}>{option}</option>)}
      </Select>
      <Select
        aria-label="Filter mentors by country"
        value={country}
        onChange={(_, data) => setCountry(data.value)}
      >
        <option value="">All countries</option>
        {countryOptions.map((option) => <option key={option} value={option}>{option}</option>)}
      </Select>
    </div>
    {error && <Text role="alert" className="formError">{error}</Text>}
    {requestMessage && <Text role="status">{requestMessage}</Text>}
    {loading ? <Text role="status">Loading mentors…</Text> : filteredMentors.length ? (
      <div className="cardGrid">
        {filteredMentors.map((mentor) => (
          <Card className="mentorCard" key={mentor.id}>
            <div className="avatar" aria-hidden="true">
              {mentor.displayName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}
            </div>
            <Title2>{mentor.displayName}</Title2>
            <Text weight="semibold">{mentor.skills.map((skill) => skill.name).join(', ') || mentor.skill || 'Mentor'}</Text>
            <Text size={200}>{[mentor.city, mentor.country].filter(Boolean).join(', ')}</Text>
            <Text>{mentor.bio}</Text>
            <Button appearance="primary" onClick={() => void requestMentorship(mentor.id)}>Request mentorship</Button>
          </Card>
        ))}
      </div>
    ) : <Text role="status">No mentors match your search and filters.</Text>}
  </section></Shell>;
}
