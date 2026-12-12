import { Button, Card, Input, Select, Tab, TabList, Text, Textarea, Title1, Title2 } from '@fluentui/react-components';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { SessionCard, type SessionRecord } from '../components/SessionCard';
import { Shell } from '../components/Shell';
import type { Role } from '../types';
import MentorDashboard from './MentorDashboard';

type DashboardTab = 'overview' | 'requests' | 'sessions' | 'goals';
type DashboardUser = {
  role: Role;
  profile: { displayName: string } | null;
};
type MentorshipRequest = {
  id: string;
  status: string;
  requestMessage: string;
  mentor: { profile: { displayName: string } | null };
};
type GoalRecord = {
  id: string;
  title: string;
  status: string;
  progress: { id: string; title: string; notes: string | null; percentComplete: number }[];
};

export default function Dashboard() {
  const [role, setRole] = useState<Role | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<DashboardUser>('/users/me')
      .then((user) => {
        if (active) setRole(user.role);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load your account');
      });
    return () => { active = false; };
  }, []);

  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'MENTOR') return <MentorDashboard />;
  if (role === 'LEARNER') return <LearnerDashboard />;
  return (
    <Shell>
      <section className="page" aria-live="polite">
        {error ? <Text role="alert" className="formError">{error}</Text> : <Text role="status">Loading your dashboard…</Text>}
      </section>
    </Shell>
  );
}

function LearnerDashboard() {
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [goals, setGoals] = useState<GoalRecord[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [selectedTab, setSelectedTab] = useState<DashboardTab>('overview');
  const [requestId, setRequestId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [sessionGoalId, setSessionGoalId] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [progressInputs, setProgressInputs] = useState<Record<string, string>>({});
  const acceptedRequests = requests.filter((request) => request.status === 'ACCEPTED');
  const activeRequestId = acceptedRequests.some((request) => request.id === requestId)
    ? requestId
    : acceptedRequests[0]?.id ?? '';
  const upcomingSessions = sessions.filter((session) => session.status === 'SCHEDULED');
  const averageProgress = goals.length
    ? Math.round(goals.reduce((sum, goal) => sum + (goal.progress[0]?.percentComplete ?? 0), 0) / goals.length)
    : 0;

  async function loadDashboard() {
    const [me, myRequests, mySessions, myGoals] = await Promise.all([
      apiRequest<DashboardUser>('/users/me'),
      apiRequest<MentorshipRequest[]>('/mentorship-requests'),
      apiRequest<SessionRecord[]>('/sessions'),
      apiRequest<GoalRecord[]>('/goals'),
    ]);
    setUser(me);
    setRequests(myRequests);
    setSessions(mySessions);
    setGoals(myGoals);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<DashboardUser>('/users/me'),
      apiRequest<MentorshipRequest[]>('/mentorship-requests'),
      apiRequest<SessionRecord[]>('/sessions'),
      apiRequest<GoalRecord[]>('/goals'),
    ])
      .then(([me, myRequests, mySessions, myGoals]) => {
        if (!active) return;
        setUser(me);
        setRequests(myRequests);
        setSessions(mySessions);
        setGoals(myGoals);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load dashboard');
      });
    return () => { active = false; };
  }, []);

  async function performAction(action: () => Promise<void>, successMessage: string) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await action();
      await loadDashboard();
      setNotice(successMessage);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The request could not be completed');
    } finally {
      setSaving(false);
    }
  }

  function createSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (new Date(scheduledAt).getTime() <= Date.now()) {
      setError('Choose a future date and time for the session.');
      return;
    }
    return performAction(async () => {
      await apiRequest('/sessions', {
        method: 'POST',
        body: JSON.stringify({
          requestId: activeRequestId,
          scheduledAt: new Date(scheduledAt).toISOString(),
          durationMinutes: Number(durationMinutes),
          goalId: sessionGoalId || undefined,
          notes: sessionNotes.trim() || undefined,
        }),
      });
      setScheduledAt('');
      setSessionNotes('');
    }, 'Session scheduled.');
  }

  function createGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    return performAction(async () => {
      await apiRequest('/goals', {
        method: 'POST',
        body: JSON.stringify({ title: goalTitle }),
      });
      setGoalTitle('');
    }, 'Goal created.');
  }

  function createProgress(event: FormEvent<HTMLFormElement>, goalId: string) {
    event.preventDefault();
    const percentComplete = Number(progressInputs[goalId]);
    return performAction(async () => {
      await apiRequest(`/goals/${goalId}/progress`, {
        method: 'POST',
        body: JSON.stringify({
          title: `Progress updated to ${percentComplete}%`,
          percentComplete,
        }),
      });
      setProgressInputs((current) => ({ ...current, [goalId]: '' }));
    }, 'Goal progress updated.');
  }

  function updateSessionNotes(id: string, notes: string) {
    return performAction(async () => {
      await apiRequest(`/sessions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ notes }),
      });
    }, 'Session notes saved.');
  }

  function completeSession(id: string) {
    return performAction(async () => {
      await apiRequest(`/sessions/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'COMPLETED' }),
      });
    }, 'Session marked completed.');
  }

  const latestSessions = sessions.slice(0, 3);

  return (
    <Shell>
      <section className="page dashboard">
        <div className="pageHeading">
          <div>
            <Text className="eyebrow">LEARNER DASHBOARD</Text>
            <Title1>Welcome, {user?.profile?.displayName ?? 'learner'}</Title1>
          </div>
          <Button appearance="primary" onClick={() => setSelectedTab('sessions')}>Schedule session</Button>
        </div>
        {error && <Text role="alert" className="formError">{error}</Text>}
        {notice && <Text role="status">{notice}</Text>}
        <TabList
          selectedValue={selectedTab}
          onTabSelect={(_, data) => setSelectedTab(data.value as DashboardTab)}
          aria-label="Learner dashboard sections"
        >
          <Tab value="overview">Overview</Tab>
          <Tab value="requests">Requests</Tab>
          <Tab value="sessions">Sessions</Tab>
          <Tab value="goals">Goals</Tab>
        </TabList>

        {selectedTab === 'overview' && (
          <>
            <div className="stats">
              <Card><Text weight="semibold">{requests.filter((request) => request.status === 'PENDING').length}</Text><Text>Pending requests</Text></Card>
              <Card><Text weight="semibold">{upcomingSessions.length}</Text><Text>Upcoming sessions</Text></Card>
              <Card><Text weight="semibold">{averageProgress}%</Text><Text>Average goal progress</Text></Card>
            </div>
            <section aria-labelledby="overview-sessions">
              <Title2 id="overview-sessions">Upcoming sessions</Title2>
              {latestSessions.length ? latestSessions.map((session) => (
                <div className="listRow" key={session.id}>
                  <span>{new Date(session.scheduledAt).toLocaleString()}</span>
                  <Text>{session.status.replaceAll('_', ' ')}</Text>
                </div>
              )) : <Text>No sessions scheduled yet.</Text>}
            </section>
          </>
        )}

        {selectedTab === 'requests' && (
          <section className="dashboardList" aria-label="Your mentorship requests">
            {requests.length ? requests.map((request) => (
              <Card className="contentCard" key={request.id}>
                <Title2>{request.mentor.profile?.displayName ?? 'Mentor'}</Title2>
                <Text>{request.requestMessage}</Text>
                <Text>Status: {request.status.replaceAll('_', ' ')}</Text>
              </Card>
            )) : <Text>You have not sent any mentorship requests yet.</Text>}
          </section>
        )}

        {selectedTab === 'sessions' && (
          <section className="dashboardList" aria-label="Your sessions">
            {acceptedRequests.length > 0 && (
              <form className="inlineForm sessionForm" onSubmit={(event) => void createSession(event)}>
                <Title2>Schedule a session</Title2>
                <label>
                  Accepted mentorship request
                  <Select required value={activeRequestId} onChange={(_, data) => setRequestId(data.value)}>
                    {acceptedRequests.map((request) => (
                      <option key={request.id} value={request.id}>
                        {request.mentor.profile?.displayName ?? 'Mentor'} — {request.id}
                      </option>
                    ))}
                  </Select>
                </label>
                <label>
                  Link a learner goal (optional)
                  <Select value={sessionGoalId} onChange={(_, data) => setSessionGoalId(data.value)}>
                    <option value="">No linked goal</option>
                    {goals.map((goal) => <option key={goal.id} value={goal.id}>{goal.title}</option>)}
                  </Select>
                </label>
                <label>
                  Date and time
                  <Input
                    required
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(_, data) => setScheduledAt(data.value)}
                  />
                </label>
                <label>
                  Duration
                  <Select value={durationMinutes} onChange={(_, data) => setDurationMinutes(data.value)}>
                    <option value="30">30 minutes</option>
                    <option value="60">60 minutes</option>
                    <option value="90">90 minutes</option>
                    <option value="120">120 minutes</option>
                  </Select>
                </label>
                <label>
                  Initial notes (optional)
                  <Textarea
                    value={sessionNotes}
                    maxLength={2000}
                    onChange={(_, data) => setSessionNotes(data.value)}
                  />
                </label>
                <Button type="submit" disabled={saving} appearance="primary">Create session</Button>
              </form>
            )}
            {sessions.length ? sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                participantLabel={session.mentor?.profile?.displayName ?? 'Mentor'}
                saving={saving}
                onSaveNotes={updateSessionNotes}
                onComplete={completeSession}
              />
            )) : <Text>No sessions scheduled yet.</Text>}
          </section>
        )}

        {selectedTab === 'goals' && (
          <section className="dashboardList" aria-label="Your learning goals">
            {goals.length ? goals.map((goal) => {
              const progress = goal.progress[0]?.percentComplete ?? 0;
              return (
                <Card className="contentCard" key={goal.id}>
                  <Title2>{goal.title}</Title2>
                  <Text>Status: {goal.status.replaceAll('_', ' ')}</Text>
                  <div className="progress" aria-label={`${progress}% complete`}><span style={{ width: `${progress}%` }} /></div>
                  <Text>{progress}% complete</Text>
                  <form className="inlineForm" onSubmit={(event) => void createProgress(event, goal.id)}>
                    <label>
                      Update progress
                      <Input
                        required
                        type="number"
                        min={0}
                        max={100}
                        value={progressInputs[goal.id] ?? ''}
                        onChange={(_, data) => setProgressInputs((current) => ({ ...current, [goal.id]: data.value }))}
                        placeholder="Percent complete"
                      />
                    </label>
                    <Button type="submit" disabled={saving} appearance="primary">Save progress</Button>
                  </form>
                </Card>
              );
            }) : <Text>No goals yet.</Text>}
            <form className="inlineForm sessionForm" onSubmit={(event) => void createGoal(event)}>
              <Title2>Create a goal</Title2>
              <label>
                Goal title
                <Input
                  required
                  minLength={3}
                  value={goalTitle}
                  onChange={(_, data) => setGoalTitle(data.value)}
                  placeholder="e.g. Build a product portfolio"
                />
              </label>
              <Button type="submit" disabled={saving} appearance="primary">Add goal</Button>
            </form>
          </section>
        )}
      </section>
    </Shell>
  );
}
