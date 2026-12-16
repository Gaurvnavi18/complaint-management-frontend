import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { motion } from 'framer-motion';
import { PlusCircle, List, Clock, CheckCircle, LogOut } from 'lucide-react';

const Dashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0 });
  const [announcements, setAnnouncements] = useState([]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    if (setUser) setUser(null);
    navigate('/login');
  };

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const [statsRes, announceRes] = await Promise.all([
          api.get('/complaints'),
          api.get('/announcements')
        ]);
        const complaints = statsRes.data;
        setStats({
          total: complaints.length,
          resolved: complaints.filter(c => c.status === 'Resolved').length,
          pending: complaints.filter(c => c.status === 'Pending').length
        });
        setAnnouncements(announceRes.data);
      } catch (err) {
        console.error('Error fetching user stats');
      }
    };
    fetchUserStats();
  }, []);

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1rem' }}>
      <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Welcome back, {user.name}!</h1>
          <p style={{ color: 'var(--text-muted)' }}>Here's what's happening with your complaints.</p>
        </div>
        <button onClick={handleLogout} className="btn glass" style={{ gap: '0.5rem', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.6rem 1.2rem' }}>
          <LogOut size={18} />
          Log Out
        </button>
      </header>

      {/* Announcements Banner */}
      {announcements.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <h4 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📢 System Broadcasts
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {announcements.slice(0, 3).map((a, i) => (
              <div key={i} className="glass" style={{ padding: '1.25rem', borderLeft: '4px solid var(--primary)', borderRadius: '8px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '1.05rem', marginBottom: '0.25rem' }}>{a.title}</div>
                <p style={{ fontSize: '0.88rem', margin: 0, color: 'rgba(255,255,255,0.85)', lineHeight: '1.4' }}>{a.content}</p>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Posted by {a.admin_name} on {a.created_at}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <Link to="/submit-complaint" style={{ textDecoration: 'none' }}>
          <motion.div whileHover={{ scale: 1.03 }} className="btn btn-primary" style={{ width: '100%', padding: '2rem', flexDirection: 'column', height: '100%' }}>
            <PlusCircle size={32} style={{ marginBottom: '1rem' }} />
            <span style={{ fontSize: '1.2rem' }}>New Complaint</span>
          </motion.div>
        </Link>
        <Link to="/view-complaints" style={{ textDecoration: 'none' }}>
          <motion.div whileHover={{ scale: 1.03 }} className="glass" style={{ width: '100%', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
            <List size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
            <span style={{ fontSize: '1.2rem', color: 'white' }}>Track Status</span>
          </motion.div>
        </Link>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Total Filed</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.total}</div>
        </div>
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ color: '#eab308', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Clock size={16} /> Pending
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.pending}</div>
        </div>
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ color: '#22c55e', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <CheckCircle size={16} /> Resolved
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.resolved}</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
