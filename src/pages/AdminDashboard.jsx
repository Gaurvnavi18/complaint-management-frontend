import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Users, FileText, CheckCircle, Clock, MoreVertical, RefreshCw, Trash2, Send, MapPin, ExternalLink, Download, Film, Image as ImageIcon, LogOut } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const AdminDashboard = ({ setUser }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('complaints');
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [newAnnounceTitle, setNewAnnounceTitle] = useState('');
  const [newAnnounceContent, setNewAnnounceContent] = useState('');
  const [announceMsg, setAnnounceMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [adminMsg, setAdminMsg] = useState('');
  const [areaFilter, setAreaFilter] = useState('All');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileMessage, setProfileMessage] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    if (setUser) setUser(null);
    navigate('/admin-login');
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, complaintsRes, usersRes, announceRes] = await Promise.all([
        api.get('/analytics'),
        api.get('/admin/complaints'),
        api.get('/admin/users'),
        api.get('/announcements')
      ]);
      setStats(statsRes.data);
      setComplaints(complaintsRes.data);
      setUsers(usersRes.data);
      setAnnouncements(announceRes.data);
    } catch (err) {
      console.error('Admin fetch error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async (format) => {
    try {
      const res = await api.get(`/admin/reports/${format}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `complaints_report.${format === 'excel' ? 'xlsx' : 'pdf'}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert('Failed to download report');
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setAnnounceMsg('');
    try {
      await api.post('/admin/announcements', { title: newAnnounceTitle, content: newAnnounceContent });
      setAnnounceMsg('Announcement broadcasted successfully!');
      setNewAnnounceTitle('');
      setNewAnnounceContent('');
      const res = await api.get('/announcements');
      setAnnouncements(res.data);
    } catch (err) {
      setAnnounceMsg(err.response?.data?.msg || 'Broadcast failed');
    }
  };

  const updateComplaint = async (id, fields) => {
    try {
      await api.put(`/admin/complaints/${id}`, fields);
      if (selectedComplaint) {
        setSelectedComplaint({ ...selectedComplaint, ...fields });
      }
      fetchData();
    } catch (err) {
      alert('Update failed');
    }
  };

  const updateUserRole = async (id, newRole) => {
    try {
      await api.put(`/admin/users/${id}/role`, { role: newRole });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.msg || 'Role update failed');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMessage('');
    try {
      await api.put('/auth/update-profile', { email: profileEmail, password: profilePassword });
      setProfileMessage('Profile updated successfully!');
      setProfilePassword(''); // clear password
    } catch (err) {
      setProfileMessage(err.response?.data?.msg || 'Profile update failed');
    }
  };

  const deleteComplaint = async (id) => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      fetchData();
      setSelectedComplaint(null);
    } catch (err) {
      alert('Delete failed');
    }
  };

  const filteredComplaints = complaints.filter(c =>
    areaFilter === 'All' || c.area === areaFilter
  );

  const chartData = stats ? {
    labels: Object.keys(stats.categories),
    datasets: [{
      label: 'Complaints by Category',
      data: Object.values(stats.categories),
      backgroundColor: ['#6366f1', '#ec4899', '#8b5cf6', '#22c55e', '#f59e0b'],
      borderWidth: 0,
    }]
  } : null;

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <h2>Admin Control Center</h2>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={() => setActiveTab('complaints')} className={`btn ${activeTab === 'complaints' ? 'btn-primary' : 'glass'}`} style={{ padding: '0.5rem 1rem' }}>Complaints</button>
            <button onClick={() => setActiveTab('users')} className={`btn ${activeTab === 'users' ? 'btn-primary' : 'glass'}`} style={{ padding: '0.5rem 1rem' }}><Users size={16} /> Users</button>
            <button onClick={() => setActiveTab('announcements')} className={`btn ${activeTab === 'announcements' ? 'btn-primary' : 'glass'}`} style={{ padding: '0.5rem 1rem' }}>Announcements</button>
            <button onClick={() => setActiveTab('profile')} className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'glass'}`} style={{ padding: '0.5rem 1rem' }}>Profile Settings</button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {activeTab === 'complaints' && (
            <>
              <button onClick={() => handleDownloadReport('excel')} className="btn glass" style={{ gap: '0.5rem', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '0.5rem 1rem' }}>
                <Download size={16} /> Excel Report
              </button>
              <button onClick={() => handleDownloadReport('pdf')} className="btn glass" style={{ gap: '0.5rem', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.5rem 1rem' }}>
                <Download size={16} /> PDF Report
              </button>
              <select className="input" style={{ width: '180px' }} value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
                <option value="All">All Areas</option>
                <option value="Central">Central</option>
                <option value="North Zone">North Zone</option>
                <option value="South Zone">South Zone</option>
                <option value="East Zone">East Zone</option>
                <option value="West Zone">West Zone</option>
              </select>
            </>
          )}
          <button onClick={fetchData} className="btn glass" style={{ gap: '0.5rem' }}>
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button onClick={handleLogout} className="btn glass" style={{ gap: '0.5rem', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </div>

      {
        activeTab === 'complaints' ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
              <StatCard icon={<FileText color="var(--primary)" />} label="Total Complaints" value={stats?.total || 0} />
              <StatCard icon={<Clock color="#eab308" />} label="Pending" value={stats?.pending || 0} />
              <StatCard icon={<CheckCircle color="#22c55e" />} label="Resolved" value={stats?.resolved || 0} />
              <StatCard icon={<MapPin color="var(--accent)" />} label="Active Areas" value="5" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
              <div className="glass" style={{ padding: '2rem', overflowX: 'auto' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Recent Submissions</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '1rem 0' }}>Complaint</th>
                      <th>Area</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredComplaints.map(c => (
                      <tr key={c._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '1rem 0' }}>
                          <div style={{ fontWeight: '500' }}>{c.subject}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.category} • {new Date(c.created_at).toLocaleDateString()}</div>
                        </td>
                        <td><span style={{ fontSize: '0.85rem' }}>{c.area}</span></td>
                        <td>
                          <select value={c.status} onChange={(e) => updateComplaint(c._id, { status: e.target.value })} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)', borderRadius: '4px', padding: '0.2rem' }}>
                            <option value="Pending">Pending</option>
                            <option value="In-Progress">In-Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => setSelectedComplaint(c)} className="btn glass" style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}>View</button>
                            <button onClick={() => deleteComplaint(c._id)} className="btn" style={{ padding: '0.4rem 0.6rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="glass" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '2rem' }}>Category Distribution</h3>
                {chartData && (
                  <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                    <Pie data={chartData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: 'white' } } } }} />
                  </div>
                )}
              </div>
            </div>
          </>
        ) : activeTab === 'users' ? (
          <div className="glass" style={{ padding: '2rem', overflowX: 'auto' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>User Management</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem 0' }}>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '1rem 0', fontWeight: '500' }}>{u.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                    <td>
                      <span style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        background: u.role === 'admin' ? 'rgba(99, 102, 241, 0.2)' : u.role === 'staff' ? 'rgba(236, 72, 153, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                        color: u.role === 'admin' ? '#818cf8' : u.role === 'staff' ? '#f472b6' : '#9ca3af'
                      }}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <select
                        value={u.role}
                        onChange={(e) => updateUserRole(u.id, e.target.value)}
                        style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)', borderRadius: '4px', padding: '0.4rem', fontSize: '0.85rem' }}
                      >
                        <option value="user">User</option>
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : activeTab === 'announcements' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div className="glass" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Broadcast New Announcement</h3>
              {announceMsg && (
                <div style={{ padding: '1rem', marginBottom: '1.5rem', background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                  {announceMsg}
                </div>
              )}
              <form onSubmit={handleCreateAnnouncement}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Title</label>
                  <input type="text" className="input" placeholder="Announcement Title" value={newAnnounceTitle} onChange={e => setNewAnnounceTitle(e.target.value)} required />
                </div>
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Content</label>
                  <textarea className="input" rows="5" placeholder="Write notice details..." value={newAnnounceContent} onChange={e => setNewAnnounceContent(e.target.value)} required></textarea>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}>Broadcast Notice</button>
              </form>
            </div>
            <div className="glass" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Announcement Broadcast History</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '450px', overflowY: 'auto' }}>
                {announcements.map((a, i) => (
                  <div key={i} className="glass" style={{ padding: '1rem', borderLeft: '3px solid var(--primary)' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>{a.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      Posted by {a.admin_name} on {a.created_at}
                    </div>
                    <p style={{ fontSize: '0.9rem', lineHeight: '1.5', margin: 0 }}>{a.content}</p>
                  </div>
                ))}
                {announcements.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No announcements posted yet.</p>}
              </div>
            </div>
          </div>
        ) : (
          <div className="glass" style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Update Admin Profile</h3>
            {profileMessage && (
              <div style={{ padding: '1rem', marginBottom: '1.5rem', background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                {profileMessage}
              </div>
            )}
            <form onSubmit={handleProfileUpdate}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>New Email Address</label>
                <input type="email" className="input" placeholder="Enter new email (optional)" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} />
              </div>
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>New Password</label>
                <input type="password" className="input" placeholder="Enter new password (optional)" value={profilePassword} onChange={e => setProfilePassword(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}>Save Profile Changes</button>
            </form>
          </div>
        )
      }

      <AnimatePresence>
        {selectedComplaint && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="glass" style={{ width: '100%', maxWidth: '1000px', padding: '2.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <h3>Full Complaint Evidence</h3>
                <button onClick={() => setSelectedComplaint(null)} className="btn glass" style={{ padding: '0.25rem 0.5rem' }}>Close</button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                <div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Subject</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{selectedComplaint.subject}</div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Media Gallery ({selectedComplaint.attachments?.length || 0} Files)</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
                      {selectedComplaint.attachments?.map((att, i) => (
                        <div key={i} className="glass" style={{ padding: '0.5rem', position: 'relative' }}>
                          {att.type === 'image' ? (
                            <img src={`/uploads/${att.filename}`} alt="attach" style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '4px' }} />
                          ) : (
                            <div style={{ width: '100%', height: '120px', background: 'black', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px' }}>
                              <Film size={32} color="white" />
                            </div>
                          )}
                          <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '0.7rem' }}>{att.type.toUpperCase()}</span>
                            <a href={`/uploads/${att.filename}`} download target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>
                              <Download size={14} />
                            </a>
                          </div>
                        </div>
                      ))}
                      {(!selectedComplaint.attachments || selectedComplaint.attachments.length === 0) && <p style={{ color: 'var(--text-muted)' }}>No attachments found.</p>}
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Description</div>
                    <p style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', lineHeight: '1.6' }}>{selectedComplaint.description}</p>
                  </div>
                </div>

                <div style={{ borderLeft: '1px solid var(--glass-border)', paddingLeft: '1.5rem' }}>
                  <div style={{ marginBottom: '2rem' }}>
                    <h4 style={{ marginBottom: '1rem' }}>Admin Action / Response</h4>
                    <textarea className="input" rows="4" placeholder="Respond to user..." defaultValue={selectedComplaint.admin_response} onChange={(e) => setAdminMsg(e.target.value)}></textarea>
                    <button onClick={() => updateComplaint(selectedComplaint._id, { admin_response: adminMsg })} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Send Response</button>
                  </div>

                  <div style={{ marginBottom: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                    <h4 style={{ marginBottom: '1rem' }}>Update Status</h4>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                      {['Pending', 'In-Progress', 'Resolved', 'Rejected'].map((statusOption) => (
                        <button
                          key={statusOption}
                          onClick={() => updateComplaint(selectedComplaint._id, { status: statusOption })}
                          className={`btn ${selectedComplaint.status === statusOption ? 'btn-primary' : 'glass'}`}
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        >
                          {statusOption}
                        </button>
                      ))}
                    </div>
                    <div>
                      <textarea
                        className="input"
                        placeholder="Add status update remarks for the user timeline..."
                        id="statusRemarksInput"
                        rows="2"
                        style={{ fontSize: '0.85rem' }}
                      ></textarea>
                      <button
                        onClick={() => {
                          const remarksVal = document.getElementById('statusRemarksInput')?.value || '';
                          updateComplaint(selectedComplaint._id, {
                            status: selectedComplaint.status,
                            remarks: remarksVal
                          });
                          if (document.getElementById('statusRemarksInput')) {
                            document.getElementById('statusRemarksInput').value = '';
                          }
                          alert('Status & Remarks updated successfully!');
                        }}
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '0.75rem', fontSize: '0.85rem', background: 'var(--secondary)' }}
                      >
                        Submit Status & Remarks
                      </button>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.9rem' }}>
                    <div style={{ color: 'var(--text-muted)' }}>Contact Details</div>
                    <div style={{ fontWeight: 'bold' }}>{selectedComplaint.contact}</div>
                    <div style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Location</div>
                    <div>{selectedComplaint.location}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Created: {new Date(selectedComplaint.created_at).toLocaleString()}</div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button onClick={() => deleteComplaint(selectedComplaint._id)} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>Delete Permanent</button>
                  <button onClick={() => setSelectedComplaint(null)} className="btn btn-primary">Done</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div >
  );
};

const StatCard = ({ icon, label, value }) => (
  <div className="glass" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>{icon}</div>
    <div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{label}</div>
      <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{value}</div>
    </div>
  </div>
);

export default AdminDashboard;
