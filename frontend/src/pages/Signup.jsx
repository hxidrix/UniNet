import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    full_name: '', username: '', email: '', password: '',
    role: 'student', department: '', batch: '', roll_number: ''
  });
  const [err, setErr] = useState('');

  const departments = [
    'Chemical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Petroleum & Gas Engineering',
    'Biomedical Engineering',
    'Computer Engineering / Computer Systems Engineering',
    'Computer Science',
    'Software Engineering',
    'Artificial Intelligence',
    'Information Technology',
    'Physics',
    'Mathematics',
    'Chemistry',
    'Environmental Sciences',
    'Business Administration (BBA/MBA)',
    'Architecture / Architecture Design',
    'Fashion Design',
    'Criminology',
    'Mechanical Technology',
    'Electrical Technology',
    'Civil Technology',
    'Chemical Technology'
  ];

  const years = ['2021', '2022', '2023', '2024', '2025', '2026'];

  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (form.roll_number && !/^[0-9]{1,3}$/.test(form.roll_number)) {
      setErr('Roll number must be 1 to 3 digits (e.g. 113).');
      return;
    }
    try {
      await signup(form);
      nav('/');
    } catch (e) {
      setErr(e.response?.data?.error || 'Signup failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-brand">UniNet</div>
        <div className="auth-hero">
          <h1>Create account</h1>
          <p>Join your campus network.</p>
        </div>

        <form onSubmit={submit} className="col">
          <div className="form-group">
            <label>Full name</label>
            <input value={form.full_name} onChange={upd('full_name')} required />
          </div>
          <div className="form-group">
            <label>Username</label>
            <input value={form.username} onChange={upd('username')} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={upd('email')} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={upd('password')} required />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select value={form.role} onChange={upd('role')}>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>
          <div className="row" style={{ gap: 12 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Department</label>
              <select value={form.department} onChange={upd('department')} required>
                <option value="">Select department</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Batch</label>
              <select value={form.batch} onChange={upd('batch')} required>
                <option value="">Select year</option>
                {years.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Roll number</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{1,3}"
              maxLength={3}
              value={form.roll_number}
              onChange={upd('roll_number')}
              placeholder="113"
            />
            <div className="muted small">Enter 1 to 3 digits only, e.g. 113.</div>
          </div>
          {err && <div className="error">{err}</div>}
          <button className="primary" type="submit">Sign up</button>
        </form>

        <p className="muted small" style={{ marginTop: 18, marginBottom: 0 }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
