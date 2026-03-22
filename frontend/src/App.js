import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';

const theme = {
  bg: '#0f172a',
  card: '#1e293b',
  primary: '#6366f1',
  textMain: '#f8fafc',
  textMuted: '#94a3b8',
  border: '#334155',
  inputBg: '#0f172a',
  danger: '#f43f5e'
};

const styles = {
  body: { backgroundColor: theme.bg, minHeight: '100vh', color: theme.textMain, fontFamily: 'Inter, sans-serif' },
  nav: {
    display: 'flex',
    gap: '24px',
    padding: '1.2rem 2rem',
    backgroundColor: theme.card,
    borderBottom: `1px solid ${theme.border}`,
    marginBottom: '2rem'
  },
  navLink: (active) => ({
    textDecoration: 'none',
    color: active ? theme.primary : theme.textMuted,
    fontWeight: '600',
    fontSize: '14px',
    transition: '0.3s'
  }),
  container: { maxWidth: '900px', margin: '0 auto', padding: '0 20px' },
  card: {
    backgroundColor: theme.card,
    borderRadius: '16px',
    padding: '32px',
    border: `1px solid ${theme.border}`,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
  },
  title: { fontSize: '28px', fontWeight: '800', marginBottom: '24px', letterSpacing: '-0.025em' },
  label: { display: 'block', fontSize: '14px', fontWeight: '500', color: theme.textMuted, marginBottom: '8px' },
  input: {
    width: '100%',
    padding: '12px 16px',
    backgroundColor: theme.inputBg,
    border: `1px solid ${theme.border}`,
    borderRadius: '10px',
    color: theme.textMain,
    fontSize: '15px',
    outline: 'none',
    marginBottom: '20px',
    boxSizing: 'border-box'
  },
  btn: {
    width: '100%',
    padding: '14px',
    backgroundColor: theme.primary,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: '0.2s'
  },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { textAlign: 'left', padding: '16px', color: theme.textMuted, borderBottom: `1px solid ${theme.border}`, fontSize: '13px' },
  td: { padding: '16px', borderBottom: `1px solid ${theme.border}`, fontSize: '15px' },
  badgeBtn: (isDelete) => ({
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    marginLeft: '8px',
    backgroundColor: isDelete ? '#451a1a' : '#1e293b',
    color: isDelete ? '#fb7185' : theme.primary,
    border: `1px solid ${isDelete ? '#7f1d1d' : theme.border}`
  })
};

function Navigation() {
  const loc = useLocation();
  return (
    <nav style={styles.nav}>
      <Link style={styles.navLink(loc.pathname === '/')} to="/">Registration</Link>
      <Link style={styles.navLink(loc.pathname === '/people')} to="/people">Directory</Link>
    </nav>
  );
}

function RegistrationForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return alert("Invalid Email");
    try {
      await axios.post('http://localhost:8000/api/people/', { name, email });
      alert("Person Registered!");
      setName(''); setEmail('');
    } catch (err) { alert("Error: Email might already exist"); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Add New Person</h2>
        <form onSubmit={handleAdd}>
          <label style={styles.label}>Full Name</label>
          <input style={styles.input} value={name} onChange={e => setName(e.target.value)} required />
          <label style={styles.label}>Email Address</label>
          <input style={styles.input} type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <button style={styles.btn}>Save Record</button>
        </form>
      </div>
    </div>
  );
}

function PeopleList() {
  const [list, setList] = useState([]);
  const [editId, setEditId] = useState(null);
  const [temp, setTemp] = useState({ name: '', email: '' });

  const load = async () => {
    const res = await axios.get('http://localhost:8000/api/people/');
    setList(res.data);
  };

  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (window.confirm("Delete this record?")) {
      await axios.delete(`http://localhost:8000/api/people/${id}/`);
      load();
    }
  };

  const save = async (id) => {
    await axios.put(`http://localhost:8000/api/people/${id}/`, temp);
    setEditId(null);
    load();
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Registered People</h2>
      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr><th style={styles.th}>Name</th><th style={styles.th}>Email</th><th style={styles.th}>Actions</th></tr>
          </thead>
          <tbody>
            {list.map(p => (
              <tr key={p.id}>
                {editId === p.id ? (
                  <>
                    <td style={styles.td}><input style={styles.input} value={temp.name} onChange={e => setTemp({...temp, name: e.target.value})} /></td>
                    <td style={styles.td}><input style={styles.input} value={temp.email} onChange={e => setTemp({...temp, email: e.target.value})} /></td>
                    <td style={styles.td}>
                      <button style={styles.badgeBtn(false)} onClick={() => save(p.id)}>Confirm</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}>{p.name}</td>
                    <td style={styles.td}>{p.email}</td>
                    <td style={styles.td}>
                      <button style={styles.badgeBtn(false)} onClick={() => {setEditId(p.id); setTemp({name:p.name, email:p.email})}}>Edit</button>
                      <button style={styles.badgeBtn(true)} onClick={() => del(p.id)}>Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <div style={styles.body}>
        <Navigation />
        <Routes>
          <Route path="/" element={<RegistrationForm />} />
          <Route path="/people" element={<PeopleList />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;