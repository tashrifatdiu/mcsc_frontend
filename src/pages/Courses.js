import React, { useEffect, useState } from 'react';
import useAuth from '../lib/useAuth';
import { fetchMyRegistrations } from '../api';
import { Link } from 'react-router-dom';

export default function Courses() {
  const user = useAuth();
  const [loading, setLoading] = useState(true);
  const [member, setMember] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        if (!user) {
          setMember(false);
          setRegistrations([]);
          return;
        }
        const res = await fetchMyRegistrations();
        const regs = res && res.registrations ? res.registrations : [];
        setRegistrations(regs);
        // member if any approved registration exists for this supabase id
        const approved = regs.some(r => r.approved === true);
        setMember(approved);
      } catch (err) {
        console.error('Courses: membership check failed', err);
        setError(err.message || 'Failed to verify membership');
        setMember(false);
        setRegistrations([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (loading) return <div style={{ maxWidth: 900, margin: '20px auto' }}>Checking membership...</div>;

  if (!user) {
    return (
      <div style={{ maxWidth: 900, margin: '20px auto', textAlign: 'center' }}>
        <h2>Club Courses</h2>
        <p>Please sign in to access club courses.</p>
        <Link to="/login" className="btn btn-primary">Sign in</Link>
      </div>
    );
  }

  if (error) return <div style={{ maxWidth: 900, margin: '20px auto' }}>{error}</div>;

  if (!member) {
    return (
      <div style={{ maxWidth: 900, margin: '20px auto', textAlign: 'center' }}>
        <h2>Club Courses</h2>
        <p>Access to courses is restricted to verified club members.</p>
        <p>Your account is not currently verified as a club member.</p>
        <p>If you have not submitted a registration, please <Link to="/registration-request">submit a registration request</Link>.</p>
        <p>If you have submitted, wait for admin approval or contact an admin.</p>
        <div style={{ marginTop: 12 }}>
          <Link to="/dashboard" className="btn btn-ghost">View my registrations</Link>
        </div>
      </div>
    );
  }

  // Example course list — you can replace with real content later
  return (
    <div style={{ maxWidth: 1000, margin: '20px auto' }}>
      <h2>Club Courses</h2>
      <p>Welcome, club member! Below are the current courses available to you.</p>
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 12 }}>
        <li className="card">
          <h3>Advanced Problem Solving</h3>
          <p>Weekly problem sessions, past papers, and mentoring.</p>
          <Link to="/courses/advanced-problems" className="btn btn-primary">Open</Link>
        </li>
        <li className="card">
          <h3>Lab Workshop</h3>
          <p>Hands-on experiments and safety training.</p>
          <Link to="/courses/lab-workshop" className="btn btn-primary">Open</Link>
        </li>
      </ul>
    </div>
  );
}
