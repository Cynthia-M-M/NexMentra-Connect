import { useState } from 'react';
import { Button } from '@fluentui/react-components';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { accessTokenStorageKey } from '../api';

function Nav() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const signedIn = Boolean(localStorage.getItem(accessTokenStorageKey));
  function signOut() {
    localStorage.removeItem(accessTokenStorageKey);
    navigate('/login');
    setMobileMenuOpen(false);
  }
  return <header className="nav">
    <button className="brand" onClick={() => { setMobileMenuOpen(false); navigate('/'); }}>NexMentra <span>Connect</span></button>
    <button
      className="navMenuToggle"
      type="button"
      aria-controls="primary-navigation"
      aria-expanded={mobileMenuOpen}
      onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
    >
      {mobileMenuOpen ? 'Close menu' : 'Menu'}
    </button>
    <div id="primary-navigation" className={`navMenu${mobileMenuOpen ? ' navMenuOpen' : ''}`}>
      <nav className="navLinks" aria-label="Primary navigation">
        <Link to="/mentors" onClick={() => setMobileMenuOpen(false)}>Find mentors</Link>
        <Link to="/resources" onClick={() => setMobileMenuOpen(false)}>Resources</Link>
        <Link to="/opportunities" onClick={() => setMobileMenuOpen(false)}>Opportunities</Link>
        {signedIn && <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>My profile</Link>}
      </nav>
      <div className="navActions">
        {signedIn
          ? <Button appearance="subtle" onClick={signOut}>Sign out</Button>
          : <>
              <Button appearance="subtle" onClick={() => { setMobileMenuOpen(false); navigate('/login'); }}>Sign in</Button>
              <Button appearance="primary" onClick={() => { setMobileMenuOpen(false); navigate('/register'); }}>Get started</Button>
            </>}
      </div>
    </div>
  </header>;
}

export function Shell({ children }: { children: ReactNode }) {
  return <><Nav/><main>{children}</main></>;
}
