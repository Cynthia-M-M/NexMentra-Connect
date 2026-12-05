import { Button } from '@fluentui/react-components';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { accessTokenStorageKey } from '../api';

function Nav() {
  const navigate = useNavigate();
  const signedIn = Boolean(localStorage.getItem(accessTokenStorageKey));
  function signOut() {
    localStorage.removeItem(accessTokenStorageKey);
    navigate('/login');
  }
  return <header className="nav">
    <button className="brand" onClick={() => navigate('/')}>NexMentra <span>Connect</span></button>
    <nav className="navLinks" aria-label="Primary navigation">
      <Link to="/mentors">Find mentors</Link><Link to="/resources">Resources</Link><Link to="/opportunities">Opportunities</Link>
    </nav>
    <div className="navActions">
      {signedIn
        ? <Button appearance="subtle" onClick={signOut}>Sign out</Button>
        : <><Button appearance="subtle" onClick={() => navigate('/login')}>Sign in</Button><Button appearance="primary" onClick={() => navigate('/register')}>Get started</Button></>}
    </div>
  </header>;
}

export function Shell({ children }: { children: ReactNode }) {
  return <><Nav/><main>{children}</main></>;
}
