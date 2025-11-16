import React from 'react';
import { useParams, Link } from 'react-router-dom';
import './Home.css';

const ALL = {
  'past-1': {
    id: 'past-1',
    title: 'Science Fair 2024',
    date: '2024-08-12',
    description: 'A showcase of student experiments and projects. Highlights included robotics demos and chemistry shows.',
    image: '/images/event-placeholder-1.svg'
  },
  'past-2': {
    id: 'past-2',
    title: 'Astronomy Night',
    date: '2024-05-22',
    description: 'Stargazing with telescopes and a short talk on constellations and planets.',
    image: '/images/event-placeholder-2.svg'
  },
  'future-1': {
    id: 'future-1',
    title: 'Robotics Workshop',
    date: '2025-03-10',
    description: 'Hands-on robotics workshop for beginners, building simple line-followers and obstacle-avoiders.',
    image: '/images/event-placeholder-1.svg'
  },
  'future-2': {
    id: 'future-2',
    title: 'Chemistry Demo Day',
    date: '2025-04-05',
    description: 'A series of safe, spectacular chemistry demonstrations illustrating reaction kinetics and color changes.',
    image: '/images/event-placeholder-2.svg'
  }
};

export default function EventDetail() {
  const { id } = useParams();
  const ev = ALL[id];

  if (!ev) return (
    <div className="home-section" style={{ maxWidth: 900, margin: '20px auto' }}>
      <h2>Event not found</h2>
      <p>We couldn't find the requested event.</p>
      <p><Link to="/events/past">Back to Events</Link></p>
    </div>
  );

  return (
    <div className="home-section" style={{ maxWidth: 900, margin: '20px auto' }}>
      <div className="section-title">
        <div className="kicker">Event</div>
        <h2>{ev.title}</h2>
      </div>

      <div style={{ borderRadius: 10, overflow: 'hidden' }}>
        <img src={ev.image} alt={ev.title} style={{ width: '100%', height: 320, objectFit: 'cover' }} />
      </div>

      <div style={{ marginTop: 12 }}>
        <p className="small-muted">{new Date(ev.date).toLocaleDateString()}</p>
        <p>{ev.description}</p>
      </div>

      <div style={{ marginTop: 12 }}>
        <Link to="/events/past" className="btn btn-ghost">Back to events</Link>
      </div>
    </div>
  );
}
