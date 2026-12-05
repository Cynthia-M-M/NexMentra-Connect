import { Button, Card, Input, Select, Tab, TabList, Text, Title1, Title2 } from '@fluentui/react-components';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Shell } from '../components/Shell';

type DashboardUser = {
  profile: { displayName: string } | null;
};
type MentorshipRequest = { id: string; status: string; mentorId: string };
type SessionRecord = { id: string; scheduledAt: string; status: string };
type GoalRecord = {
  id: string;
  title: string;
  status: string;
  progress: { percentComplete: number }[];
};

export default function Dashboard() {
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [goals, setGoals] = useState<GoalRecord[]>([]);
  const [error, setError] = useState('');
  const [requestId, setRequestId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [progressInputs, setProgressInputs] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const acceptedRequests = requests.filter((request) => request.status === 'ACCEPTED');
  const activeRequestId = requestId || acceptedRequests[0]?.id || '';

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

  async function createSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await apiRequest('/sessions', {
        method: 'POST',
        body: JSON.stringify({ requestId: activeRequestId, scheduledAt: new Date(scheduledAt).toISOString(), durationMinutes: 60 }),
      });
      setNotice('Session scheduled.');
      await loadDashboard();
    } catch (requestError) {
      setNotice(requestError instanceof Error ? requestError.message : 'Could not schedule session');
    } finally {
      setSaving(false);
    }
  }

  async function createGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await apiRequest('/goals', {
        method: 'POST',
        body: JSON.stringify({ title: goalTitle }),
      });
      setGoalTitle('');
      setNotice('Goal created.');
      await loadDashboard();
    } catch (requestError) {
      setNotice(requestError instanceof Error ? requestError.message : 'Could not create goal');
    } finally {
      setSaving(false);
    }
  }

  async function createProgress(event: FormEvent<HTMLFormElement>, goalId: string) {
    event.preventDefault();
    const percentComplete = Number(progressInputs[goalId]);
    setSaving(true);
    setNotice('');
    try {
      await apiRequest(`/goals/${goalId}/progress`, {
        method: 'POST',
        body: JSON.stringify({
          title: `Progress updated to ${percentComplete}%`,
          percentComplete,
        }),
      });
      setProgressInputs((current) => ({ ...current, [goalId]: '' }));
      setNotice('Goal progress updated.');
      await loadDashboard();
    } catch (requestError) {
      setNotice(requestError instanceof Error ? requestError.message : 'Could not update goal progress');
    } finally {
      setSaving(false);
    }
  }

  const upcomingSessions = sessions.filter((session) => session.status === 'SCHEDULED');
  const averageProgress = goals.length
    ? Math.round(
        goals.reduce((sum, goal) => sum + (goal.progress[0]?.percentComplete ?? 0), 0) /
          goals.length,
      )
    : 0;

  return <Shell><section className="page dashboard">
    <div className="pageHeading"><div><Text className="eyebrow">LEARNER DASHBOARD</Text><Title1>Welcome, {user?.profile?.displayName ?? 'learner'}</Title1></div><Button appearance="primary">Schedule session</Button></div>
    {error && <Text role="alert" className="formError">{error}</Text>}
    {notice && <Text role="status">{notice}</Text>}
    <TabList><Tab value="overview">Overview</Tab><Tab value="requests">Requests</Tab><Tab value="sessions">Sessions</Tab><Tab value="goals">Goals</Tab></TabList>
    <div className="stats"><Card><Text weight="semibold">{requests.filter(request => request.status === 'PENDING').length}</Text><Text>Pending requests</Text></Card><Card><Text weight="semibold">{upcomingSessions.length}</Text><Text>Upcoming sessions</Text></Card><Card><Text weight="semibold">{averageProgress}%</Text><Text>Average goal progress</Text></Card></div>
    <div className="dashboardGrid"><Card><Title2>Upcoming sessions</Title2>{upcomingSessions.length ? upcomingSessions.map(session => <div className="listRow" key={session.id}><span>{new Date(session.scheduledAt).toLocaleString()}</span><Text>{session.status}</Text></div>) : <Text>No sessions scheduled yet.</Text>}{acceptedRequests.length > 0 && <form className="inlineForm" onSubmit={createSession}><label>Accepted mentorship request<Select required value={activeRequestId} onChange={(_, data) => setRequestId(data.value)}>{acceptedRequests.map((request) => <option key={request.id} value={request.id}>{request.id}</option>)}</Select></label><label>Schedule date and time<Input required type="datetime-local" value={scheduledAt} onChange={(_, data) => setScheduledAt(data.value)} /></label><Button type="submit" disabled={saving} appearance="primary">Create session</Button></form>}</Card><Card><Title2>Active goals</Title2>{goals.length ? goals.map(goal => { const progress = goal.progress[0]?.percentComplete ?? 0; return <div key={goal.id}><Text weight="semibold">{goal.title}</Text><div className="progress"><span style={{width:`${progress}%`}} /></div><Text size={200}>{progress}% complete</Text><form className="inlineForm" onSubmit={(event) => void createProgress(event, goal.id)}><label>Update progress<Input required type="number" min={0} max={100} value={progressInputs[goal.id] ?? ''} onChange={(_, data) => setProgressInputs((current) => ({ ...current, [goal.id]: data.value }))} placeholder="Percent complete" /></label><Button type="submit" disabled={saving} appearance="primary">Save progress</Button></form></div>; }) : <Text>No goals yet.</Text>}<form className="inlineForm" onSubmit={createGoal}><label>New goal<Input required minLength={3} value={goalTitle} onChange={(_, data) => setGoalTitle(data.value)} placeholder="e.g. Build a product portfolio" /></label><Button type="submit" disabled={saving} appearance="primary">Add goal</Button></form></Card></div>
  </section></Shell>;
}
