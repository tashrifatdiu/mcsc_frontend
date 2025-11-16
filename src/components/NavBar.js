import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../index.css';
import { supabase } from '../lib/supabase';

const NavBar = () => {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const navRef = useRef(null);
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    // fetch course list for dropdown
    let mounted = true;
    (async () => {
      try {
        const res = await fetch((process.env.REACT_APP_API_BASE || 'http://localhost:5000').replace(/\/$/, '') + '/api/courses');
        const data = await res.json().catch(() => null);
        if (!mounted) return;
        if (data && Array.isArray(data.courses)) setCourses(data.courses.slice(0, 10));
      } catch (err) {
        // ignore
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Load current user on mount and subscribe to auth changes
  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      try {
        const { data } = await supabase.auth.getUser();
        if (!mounted) return;
        setUser(data?.user ?? null);
      } catch (err) {
        console.warn('Failed to get supabase user', err);
      }
    }

    loadUser();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      // unsubscribe
      if (sub && typeof sub.subscription?.unsubscribe === 'function') {
        sub.subscription.unsubscribe();
      } else if (sub?.unsubscribe) {
        sub.unsubscribe();
      }
    };
  }, []);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    function onDocClick(e) {
      if (!navRef.current) return;
      if (open && !navRef.current.contains(e.target)) {
        setOpen(false);
      }
    }

    function onKey(e) {
      if (e.key === 'Escape' && open) setOpen(false);
    }

    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('touchstart', onDocClick);
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('touchstart', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Focus-trap: when the mobile nav is open, keep focus inside nav links
  useEffect(() => {
    if (!open || !navRef.current) return;

    const container = navRef.current;
    const focusableSelector = 'a, button, [tabindex]:not([tabindex="-1"])';
    const focusable = Array.from(container.querySelectorAll(focusableSelector)).filter(el => !el.hasAttribute('disabled'));
    if (focusable.length) {
      focusable[0].focus();
    }

    function handleKey(e) {
      if (e.key !== 'Tab') return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  async function handleLogout() {
    try {
      await supabase.auth.signOut();
      // Remove any local storage you used for session copies
      try {
        localStorage.removeItem('mcsc_user');
        localStorage.removeItem('mcsc_token');
        sessionStorage.removeItem('mcsc_user');
        sessionStorage.removeItem('mcsc_supabase_session');
      } catch (err) {
        // ignore
      }
      setUser(null);
      setOpen(false);
      navigate('/login');
    } catch (err) {
      console.error('Logout failed', err);
    }
  }

  return (
    <nav className="site-nav" role="navigation" ref={navRef}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div className="brand">Milestone College Science Club</div>
        <button
          className="nav-toggle btn btn-ghost"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          ☰
        </button>
      </div>

      <div className={`nav-links ${open ? 'open' : 'collapsed'}`}>
        <Link to="/" onClick={() => setOpen(false)}>Home</Link>
        <div className="nav-item-with-dropdown">
          <Link to="/courses" onClick={() => setOpen(false)}>Courses</Link>
          {courses.length > 0 && (
            <div className="nav-dropdown">
              {courses.map(c => <Link key={c._id} to={`/courses#${c._id}`} onClick={() => setOpen(false)}>{c.title}</Link>)}
            </div>
          )}
        </div>
        <Link to="/journal" onClick={() => setOpen(false)}>Journal</Link>
        <Link to="/journal/gallery" onClick={() => setOpen(false)}>Gallery</Link>
        <Link to="/events/past" onClick={() => setOpen(false)}>Past Events</Link>
        <Link to="/events/future" onClick={() => setOpen(false)}>Upcoming Events</Link>
        <Link to="/club" onClick={() => setOpen(false)}>Club</Link>
        <Link to="/olympiad" onClick={() => setOpen(false)}>Olympiad</Link>
        <Link to="/registration-request" onClick={() => setOpen(false)}>Registration Request</Link>
        <Link to="/admin-verify" onClick={() => setOpen(false)}>Admin Verify</Link>
        {!user && <Link to="/login" onClick={() => setOpen(false)}>Login</Link>}
        {!user && <Link to="/signup" onClick={() => setOpen(false)}>Sign Up</Link>}
        {user && <Link to="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>}
      </div>

      <div style={{ marginLeft: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
        {user ? (
          <>
            <div style={{ 
              color: 'var(--primary)', 
              fontSize: 14,
              textShadow: 'var(--primary-glow)'
            }}>
              {user.user_metadata?.full_name
                ? user.user_metadata.full_name
                : (user.email || user.id)}
            </div>
            <button className="btn btn-ghost" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : null}
      </div>
    </nav>
  );
};

export default NavBar;