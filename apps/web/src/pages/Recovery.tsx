import { Button, Card, Text, Title2 } from '@fluentui/react-components';
import { useNavigate } from 'react-router-dom';
import { Shell } from '../components/Shell';

export default function Recovery() {
  const navigate = useNavigate();

  return (
    <Shell>
      <section className="authWrap">
        <Card className="authCard">
          <Title2>Password recovery</Title2>
          <Text role="status">
            Password recovery email is not configured for this capstone demo. No reset email has been sent.
          </Text>
          <Button appearance="primary" onClick={() => navigate('/login')}>Back to sign in</Button>
        </Card>
      </section>
    </Shell>
  );
}
