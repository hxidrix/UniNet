import { useState } from 'react';
import api from '../api/client.js';

const REASONS = [
  { v: 'harassment', l: 'Harassment' },
  { v: 'spam', l: 'Spam' },
  { v: 'hate_speech', l: 'Hate speech' },
  { v: 'inappropriate', l: 'Inappropriate content' },
  { v: 'fake_information', l: 'Fake information' },
  { v: 'other', l: 'Other' },
];

export default function ReportModal({ targetType, targetId, onClose }) {
  const [reason, setReason] = useState('spam');
  const [explanation, setExplanation] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const body = { reason, explanation };
    if (targetType === 'post') body.post_id = targetId;
    else body.comment_id = targetId;
    await api.post('/reports', body);
    setDone(true);
    setTimeout(onClose, 900);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Report {targetType}</h3>
        {done ? (
          <p>Report submitted. Thank you.</p>
        ) : (
          <form onSubmit={submit} className="col">
            <div className="form-group">
              <label>Reason</label>
              <select value={reason} onChange={e => setReason(e.target.value)}>
                {REASONS.map(r => <option key={r.v} value={r.v}>{r.l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Explanation</label>
              <textarea value={explanation} onChange={e => setExplanation(e.target.value)}
                placeholder="Optional details" />
            </div>
            <div className="row">
              <button type="button" onClick={onClose}>Cancel</button>
              <button className="primary" type="submit">Submit report</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
