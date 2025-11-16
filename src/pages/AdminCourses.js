import React, { useEffect, useState } from 'react';
import { adminLogin, adminCreateCourse, adminFetchPendingJournals, adminFetchJournalById } from '../api';
import { adminFetchPendingJournals as dummy } from '../api';
import { fetchCourses, adminUpdateCourse, adminDeleteCourse } from '../api';

const LOCAL_TOKEN_KEY = 'mcsc_admin_token';
const LOCAL_ADMIN_KEY = 'mcsc_admin_info';

export default function AdminCourses() {
  const [adminInfo, setAdminInfo] = useState(() => {
    try { const raw = localStorage.getItem(LOCAL_ADMIN_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem(LOCAL_TOKEN_KEY) || null);
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', modules: [] });
  const [message, setMessage] = useState(null);

  useEffect(() => { if (token) loadCourses(); }, [token]);

  async function loadCourses() {
    setLoading(true); setMessage(null);
    try {
      const res = await fetchCourses();
      setCourses(res.courses || []);
    } catch (err) {
      console.error('load courses err', err); setMessage(err.message || 'Failed to load');
    } finally { setLoading(false); }
  }

  async function handleCreate() {
    setMessage(null);
    try {
      const res = await adminCreateCourse(form, token);
      setMessage('Created');
      setForm({ title: '', description: '', modules: [] });
      await loadCourses();
    } catch (err) { console.error('create failed', err); setMessage(err.message || 'Create failed'); }
  }

  async function handleSave(id) {
    setMessage(null);
    try {
      await adminUpdateCourse(id, form, token);
      setMessage('Saved'); setEditing(null); await loadCourses();
    } catch (err) { console.error('save failed', err); setMessage(err.message || 'Save failed'); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete course?')) return;
    setMessage(null);
    try {
      await adminDeleteCourse(id, token);
      setMessage('Deleted'); await loadCourses();
    } catch (err) { console.error('delete failed', err); setMessage(err.message || 'Delete failed'); }
  }

  function startEdit(c) {
    setEditing(c._id);
    setForm({ title: c.title || '', description: c.description || '', modules: c.modules || [] });
  }

  function addModule() {
    setForm(prev => ({ ...prev, modules: [...prev.modules, { title: 'New module', description: '', videoUrl: '' }] }));
  }

  function updateModule(idx, key, value) {
    setForm(prev => {
      const modules = prev.modules.slice(); modules[idx] = { ...modules[idx], [key]: value }; return { ...prev, modules };
    });
  }

  if (!token || !adminInfo) {
    return (
      <div className="card form-card" style={{ maxWidth: 520, margin: '20px auto' }}>
        <h2>Admin Login — Manage Courses</h2>
        <p>Use the Admin Verify login or admin login modal to authenticate first at /admin-verify.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '20px auto' }}>
      <h2>Manage Courses — {adminInfo.username}</h2>
      {message && <div className="status">{message}</div>}
      <div style={{ marginTop: 12 }}>
        <h3>Create new course</h3>
        <label>Title<input value={form.title} onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))} /></label>
        <label>Description<textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} /></label>
        <div>
          <h4>Modules</h4>
          {form.modules.map((m, i) => (
            <div key={i} className="card" style={{ marginBottom: 8 }}>
              <label>Title<input value={m.title} onChange={e => updateModule(i, 'title', e.target.value)} /></label>
              <label>Description<textarea value={m.description} onChange={e => updateModule(i, 'description', e.target.value)} /></label>
              <label>Video URL<input value={m.videoUrl} onChange={e => updateModule(i, 'videoUrl', e.target.value)} /></label>
            </div>
          ))}
          <div style={{ marginTop: 6 }}>
            <button className="btn btn-ghost" onClick={addModule}>Add module</button>
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          {!editing && <button className="btn btn-primary" onClick={handleCreate}>Create course</button>}
          {editing && <button className="btn btn-primary" onClick={() => handleSave(editing)}>Save changes</button>}
        </div>
      </div>

      <hr />

      <h3>Existing courses</h3>
      {loading ? <div>Loading...</div> : (
        <div style={{ display: 'grid', gap: 12 }}>
          {courses.map(c => (
            <div key={c._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ margin: 0 }}>{c.title}</h4>
                  <div style={{ color: '#6b7280' }}>{c.description}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-ghost" onClick={() => startEdit(c)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(c._id)}>Delete</button>
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <strong>Modules:</strong>
                <ol>
                  {(c.modules || []).map((m, i) => (
                    <li key={i}>{m.title} {m.videoUrl ? <span style={{ color: '#6b7280', fontSize: 12 }}>({m.videoUrl})</span> : null}</li>
                  ))}
                </ol>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
