import { Button, Input, Text, Textarea, Title1 } from '@fluentui/react-components';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Shell } from '../components/Shell';
import type { Role } from '../types';

type ProfileResponse = {
  role: Role;
  profile: {
    displayName: string;
    bio: string | null;
    city: string | null;
    country: string | null;
    availability: string[];
    skills: { name: string }[];
  } | null;
};

export default function Profile() {
  const [role, setRole] = useState<Role>('LEARNER');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [skills, setSkills] = useState('');
  const [availability, setAvailability] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<ProfileResponse>('/users/me')
      .then(({ role: currentRole, profile }) => {
        if (!active) return;
        setRole(currentRole);
        setDisplayName(profile?.displayName ?? '');
        setBio(profile?.bio ?? '');
        setCity(profile?.city ?? '');
        setCountry(profile?.country ?? '');
        setSkills(profile?.skills.map((skill) => skill.name).join(', ') ?? '');
        setAvailability(profile?.availability.join(', ') ?? '');
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load your profile');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/profiles/me', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName,
          bio,
          city,
          country,
          skills: skills.split(',').map((skill) => skill.trim()).filter(Boolean),
          availability: availability.split(',').map((slot) => slot.trim()).filter(Boolean),
        }),
      });
      setNotice('Profile saved.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not save your profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Shell>
      <section className="page">
        <div className="pageHeading">
          <div>
            <Text className="eyebrow">{role} PROFILE</Text>
            <Title1>My profile</Title1>
          </div>
        </div>
        {error && <Text role="alert" className="formError">{error}</Text>}
        {notice && <Text role="status">{notice}</Text>}
        {loading ? <Text role="status">Loading your profile…</Text> : (
          <form className="inlineForm sessionForm" onSubmit={(event) => void saveProfile(event)}>
            <label>
              Display name
              <Input
                required
                minLength={2}
                value={displayName}
                onChange={(_, data) => setDisplayName(data.value)}
              />
            </label>
            <label>
              About me
              <Textarea
                value={bio}
                maxLength={2000}
                onChange={(_, data) => setBio(data.value)}
              />
            </label>
            <label>
              City
              <Input value={city} onChange={(_, data) => setCity(data.value)} />
            </label>
            <label>
              Country
              <Input value={country} onChange={(_, data) => setCountry(data.value)} />
            </label>
            <label>
              Skills (comma-separated)
              <Input
                value={skills}
                onChange={(_, data) => setSkills(data.value)}
                placeholder="Product strategy, career coaching"
              />
            </label>
            <label>
              Availability (comma-separated)
              <Input
                value={availability}
                onChange={(_, data) => setAvailability(data.value)}
                placeholder="Weekday evenings, Friday"
              />
            </label>
            {role === 'MENTOR' && (
              <Text>Your skills and country help learners find you in the mentor directory.</Text>
            )}
            <Button type="submit" appearance="primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save profile'}
            </Button>
          </form>
        )}
      </section>
    </Shell>
  );
}
