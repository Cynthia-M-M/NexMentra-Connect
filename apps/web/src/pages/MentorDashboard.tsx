import { Button, Card, Input, Tab, TabList, Text, Title1, Title2 } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { SessionCard, type SessionRecord } from '../components/SessionCard';
import { Shell } from '../components/Shell';

type RequestRecord = {
  id: string;
  status: string;
  requestMessage: string;
  learner: { profile: { displayName: string } | null };
};

type MentorTab = 'requests' | 'sessions';

export default function MentorDashboard() {
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [responseInputs, setResponseInputs] = useState<Record<string, string>>({});
  const [selectedTab, setSelectedTab] = useState<MentorTab>('requests');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadDashboard() {
    const [myRequests, mySessions] = await Promise.all([
      apiRequest<RequestRecord[]>('/mentorship-requests'),
      apiRequest<SessionRecord[]>('/sessions'),
    ]);
    setRequests(myRequests);
    setSessions(mySessions);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<RequestRecord[]>('/mentorship-requests'),
      apiRequest<SessionRecord[]>('/sessions'),
    ])
      .then(([myRequests, mySessions]) => {
        if (!active) return;
        setRequests(myRequests);
        setSessions(mySessions);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load mentor dashboard');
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

  function respondToRequest(id: string, status: 'ACCEPTED' | 'DECLINED') {
    return performAction(async () => {
      await apiRequest(`/mentorship-requests/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, responseMessage: responseInputs[id] ?? '' }),
      });
    }, `Request ${status === 'ACCEPTED' ? 'accepted' : 'declined'}.`);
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

  const pendingRequests = requests.filter((request) => request.status === 'PENDING');
  const upcomingSessions = sessions.filter((session) => session.status === 'SCHEDULED');

  return (
    <Shell>
      <section className="page dashboard">
        <div className="pageHeading">
          <div>
            <Text className="eyebrow">MENTOR DASHBOARD</Text>
            <Title1>Mentorship workspace</Title1>
          </div>
          <div className="statsInline">
            <Text>{pendingRequests.length} pending requests</Text>
            <Text>{upcomingSessions.length} upcoming sessions</Text>
          </div>
        </div>
        {error && <Text role="alert" className="formError">{error}</Text>}
        {notice && <Text role="status">{notice}</Text>}
        <TabList
          selectedValue={selectedTab}
          onTabSelect={(_, data) => setSelectedTab(data.value as MentorTab)}
          aria-label="Mentor dashboard sections"
        >
          <Tab value="requests">Requests</Tab>
          <Tab value="sessions">Sessions</Tab>
        </TabList>

        {selectedTab === 'requests' && (
          <section className="dashboardList" aria-label="Mentorship requests">
            {requests.length ? requests.map((request) => (
              <Card className="contentCard" key={request.id}>
                <Title2>{request.learner.profile?.displayName ?? 'Learner'}</Title2>
                <Text>{request.requestMessage}</Text>
                <Text>Status: {request.status.replaceAll('_', ' ')}</Text>
                {request.status === 'PENDING' && (
                  <>
                    <label>
                      Response (optional)
                      <Input
                        value={responseInputs[request.id] ?? ''}
                        onChange={(_, data) => setResponseInputs((current) => ({
                          ...current,
                          [request.id]: data.value,
                        }))}
                      />
                    </label>
                    <div className="sessionActions">
                      <Button
                        appearance="primary"
                        disabled={saving}
                        onClick={() => void respondToRequest(request.id, 'ACCEPTED')}
                      >
                        Accept
                      </Button>
                      <Button
                        disabled={saving}
                        onClick={() => void respondToRequest(request.id, 'DECLINED')}
                      >
                        Decline
                      </Button>
                    </div>
                  </>
                )}
              </Card>
            )) : <Text>No mentorship requests yet.</Text>}
          </section>
        )}

        {selectedTab === 'sessions' && (
          <section className="dashboardList" aria-label="Mentorship sessions">
            {sessions.length ? sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                participantLabel={session.learner?.profile?.displayName ?? 'Learner'}
                saving={saving}
                onSaveNotes={updateSessionNotes}
                onComplete={completeSession}
              />
            )) : <Text>No sessions yet.</Text>}
          </section>
        )}
      </section>
    </Shell>
  );
}
