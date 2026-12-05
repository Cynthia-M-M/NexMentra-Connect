import { Button, Card, Text, Title1, Title2 } from '@fluentui/react-components';
import { ArrowRight24Regular, BookOpen24Regular, PeopleTeam24Regular, TargetArrow24Regular } from '@fluentui/react-icons';
import { useNavigate } from 'react-router-dom';
import { Shell } from '../components/Shell';

export default function Landing() {
  const navigate = useNavigate();
  return <Shell><section className="hero">
    <div>
      <Text className="eyebrow">MENTORSHIP & CAREER GROWTH</Text>
      <Title1 className="heroTitle">Connect with people who can help you move forward.</Title1>
      <Text className="heroText">Discover experienced mentors, set meaningful goals, and build practical skills through a focused community.</Text>
      <div className="heroActions"><Button size="large" appearance="primary" onClick={() => navigate('/register')}>Explore mentorship <ArrowRight24Regular /></Button><Button size="large" onClick={() => navigate('/mentors')}>Browse mentors</Button></div>
    </div>
    <Card className="heroCard">
      <div className="goalRow"><span className="iconBubble"><TargetArrow24Regular /></span><div><Text weight="semibold">Career readiness</Text><Text size={200}>Goal in progress</Text></div><Text weight="semibold">72%</Text></div>
      <div className="progress"><span /></div>
      <div className="miniGrid"><Card><Text weight="semibold">3</Text><Text size={200}>Upcoming sessions</Text></Card><Card><Text weight="semibold">8</Text><Text size={200}>Skills in progress</Text></Card></div>
    </Card>
  </section>
  <section className="featureBand"><Card><PeopleTeam24Regular/><Title2>Find your mentor</Title2><Text>Search by expertise, availability, and location.</Text></Card><Card><TargetArrow24Regular/><Title2>Track progress</Title2><Text>Turn career goals into clear milestones.</Text></Card><Card><BookOpen24Regular/><Title2>Grow with intention</Title2><Text>Explore resources and relevant opportunities.</Text></Card></section>
  </Shell>;
}
