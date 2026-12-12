import { Button, Card, Text, Textarea, Title2 } from '@fluentui/react-components';
import type { FormEvent } from 'react';
import { useState } from 'react';

export type SessionRecord = {
  id: string;
  scheduledAt: string;
  durationMinutes: number;
  status: string;
  notes: string | null;
  goal: {
    title: string;
    progress: { percentComplete: number }[];
  } | null;
  learner?: { profile: { displayName: string } | null };
  mentor?: { profile: { displayName: string } | null };
};

type SessionCardProps = {
  session: SessionRecord;
  participantLabel?: string;
  saving: boolean;
  onSaveNotes: (id: string, notes: string) => Promise<void>;
  onComplete: (id: string) => Promise<void>;
};

export function SessionCard({
  session,
  participantLabel,
  saving,
  onSaveNotes,
  onComplete,
}: SessionCardProps) {
  const [notes, setNotes] = useState(session.notes ?? '');

  async function saveNotes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSaveNotes(session.id, notes);
  }

  const progress = session.goal?.progress[0]?.percentComplete;

  return (
    <Card className="sessionCard">
      <div className="pageHeading">
        <div>
          <Title2>{new Date(session.scheduledAt).toLocaleString()}</Title2>
          {participantLabel && <Text>{participantLabel}</Text>}
        </div>
        <Text>{session.status.replaceAll('_', ' ')}</Text>
      </div>
      <Text>{session.durationMinutes} minutes</Text>
      {session.goal && (
        <div>
          <Text weight="semibold">Linked learner goal: {session.goal.title}</Text>
          {progress !== undefined && <Text>Latest progress: {progress}%</Text>}
        </div>
      )}
      <form className="inlineForm" onSubmit={(event) => void saveNotes(event)}>
        <label>
          Session notes and takeaways
          <Textarea
            value={notes}
            maxLength={2000}
            onChange={(_, data) => setNotes(data.value)}
            placeholder="Record notes or key takeaways"
          />
        </label>
        <div className="sessionActions">
          <Button type="submit" disabled={saving}>Save notes</Button>
          {session.status === 'SCHEDULED' && (
            <Button
              type="button"
              appearance="primary"
              disabled={saving}
              onClick={() => void onComplete(session.id)}
            >
              Mark completed
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
