import { Button, Card, Text, Title1, Title2 } from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { Shell } from '../components/Shell';
import type { Role } from '../types';

type AdminUser = {
  id: string;
  email: string;
  role: Role;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  createdAt: string;
  profile: { displayName: string } | null;
};

type AdminRequest = {
  id: string;
  status: string;
  requestMessage: string;
  createdAt: string;
  learner: { profile: { displayName: string } | null };
  mentor: { profile: { displayName: string } | null };
};

type AdminSummary = {
  users: number;
  mentors: number;
  pendingRequests: number;
};

export default function Admin() {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingUserId, setSavingUserId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadAdminData() {
    const [nextSummary, nextUsers, nextRequests] = await Promise.all([
      apiRequest<AdminSummary>('/admin/summary'),
      apiRequest<AdminUser[]>('/admin/users'),
      apiRequest<AdminRequest[]>('/mentorship-requests'),
    ]);
    setSummary(nextSummary);
    setUsers(nextUsers);
    setRequests(nextRequests);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<AdminSummary>('/admin/summary'),
      apiRequest<AdminUser[]>('/admin/users'),
      apiRequest<AdminRequest[]>('/mentorship-requests'),
    ])
      .then(([nextSummary, nextUsers, nextRequests]) => {
        if (!active) return;
        setSummary(nextSummary);
        setUsers(nextUsers);
        setRequests(nextRequests);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load administration data');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function changeAccountStatus(user: AdminUser) {
    const status = user.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    setSavingUserId(user.id);
    setError('');
    setNotice('');
    try {
      await apiRequest(`/admin/users/${user.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadAdminData();
      setNotice(`${user.profile?.displayName ?? user.email} is now ${status.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update the account');
    } finally {
      setSavingUserId('');
    }
  }

  return (
    <Shell>
      <section className="page">
        <div className="pageHeading">
          <div>
            <Text className="eyebrow">ADMIN DASHBOARD</Text>
            <Title1>Administration</Title1>
          </div>
        </div>
        {error && <Text role="alert" className="formError">{error}</Text>}
        {notice && <Text role="status">{notice}</Text>}
        {loading ? <Text role="status">Loading administration data…</Text> : (
          <>
            <div className="stats">
              <Card><Text weight="semibold">{summary?.users ?? 0}</Text><Text>Users</Text></Card>
              <Card><Text weight="semibold">{summary?.mentors ?? 0}</Text><Text>Active mentors</Text></Card>
              <Card><Text weight="semibold">{summary?.pendingRequests ?? 0}</Text><Text>Pending requests</Text></Card>
            </div>

            <section className="dashboardList" aria-labelledby="admin-users-heading">
              <Title2 id="admin-users-heading">Accounts</Title2>
              {users.length ? users.map((user) => (
                <Card className="contentCard" key={user.id}>
                  <div className="pageHeading">
                    <div>
                      <Text weight="semibold">{user.profile?.displayName ?? 'Unnamed account'}</Text>
                      <Text>{user.email}</Text>
                      <Text>{user.role} · {user.status}</Text>
                    </div>
                    {user.role !== 'ADMIN' && (
                      <Button
                        disabled={Boolean(savingUserId)}
                        onClick={() => void changeAccountStatus(user)}
                      >
                        {savingUserId === user.id
                          ? 'Saving…'
                          : user.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                      </Button>
                    )}
                  </div>
                </Card>
              )) : <Text>No accounts found.</Text>}
            </section>

            <section className="dashboardList" aria-labelledby="admin-requests-heading">
              <Title2 id="admin-requests-heading">Mentorship requests</Title2>
              {requests.length ? requests.map((request) => (
                <Card className="contentCard" key={request.id}>
                  <Text weight="semibold">
                    {request.learner.profile?.displayName ?? 'Learner'} → {request.mentor.profile?.displayName ?? 'Mentor'}
                  </Text>
                  <Text>{request.requestMessage}</Text>
                  <Text>{request.status.replaceAll('_', ' ')}</Text>
                </Card>
              )) : <Text>No mentorship requests yet.</Text>}
            </section>
          </>
        )}
      </section>
    </Shell>
  );
}
