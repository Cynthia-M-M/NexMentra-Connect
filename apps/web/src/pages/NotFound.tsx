import { Button, Card, Text, Title1 } from '@fluentui/react-components';
import { useNavigate } from 'react-router-dom';
import { Shell } from '../components/Shell';

export default function NotFound() {
  const navigate = useNavigate();
  return <Shell><section className="authWrap"><Card className="authCard"><Title1>404</Title1><Text>The page you requested could not be found.</Text><Button onClick={() => navigate('/')}>Return home</Button></Card></section></Shell>;
}
