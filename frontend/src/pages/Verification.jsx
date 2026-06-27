import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function Verification() {
  const [form, setForm] = useState({ requested_department: '', requested_batch: '', reason: '' });
  const [mine, setMine] = useState([]);
  const [done, setDone] = useState(false);

  const load = () => api.get('/verifications/mine').then(r => setMine(r.data));
  useEffect(() => { load(); }, []);

  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/verifications', form);
    setDone(true);
    setForm({ requested_department: '', requested_batch: '', reason: '' });
    load();
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Account</p>
          <h1>Verification request</h1>
        </div>
      </div>

      <div className="card">
        <form onSubmit={submit} className="col" style={{ gap: 16 }}>
          <div className="form-group">
            <label>Department</label>
            <input value={form.requested_department} onChange={upd('requested_department')} />
          </div>
          <div className="form-group">
            <label>Batch</label>
            <input value={form.requested_batch} onChange={upd('requested_batch')} />
          </div>
          <div className="form-group">
            <label>Reason</label>
            <textarea value={form.reason} onChange={upd('reason')} />
          </div>
          <button className="primary">Submit</button>
          {done && <p className="muted small">Request submitted.</p>}
        </form>
      </div>

      <div className="section-header">
        <h3>My requests</h3>
        <span className="muted">{mine.length} total</span>
      </div>
      {mine.map(r => (
        <div key={r.id} className="card">
          <div>{r.requested_department || '-'} / {r.requested_batch || '-'}</div>
          <div className="muted small">Status: {r.status}</div>
        </div>
      ))}
    </>
  );
}
