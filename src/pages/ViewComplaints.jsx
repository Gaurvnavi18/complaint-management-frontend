import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Clock, CheckCircle, AlertCircle, ChevronRight, Trash2, MessageSquare, MapPin, Download, Film, Image as ImageIcon } from 'lucide-react';

const ViewComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const idParam = queryParams.get('id');
    if (idParam) {
      fetchSingleComplaint(idParam);
    } else {
      fetchComplaints();
    }
  }, []);

  useEffect(() => {
    const cleanSearch = search.trim().toUpperCase();
    if (cleanSearch.startsWith('COMP-') && cleanSearch.length === 11) {
      fetchSingleSearchComplaint(cleanSearch);
    }
  }, [search]);

  const fetchSingleSearchComplaint = async (id) => {
    try {
      const res = await api.get(`/complaints/${id}`);
      if (res.data) {
        setComplaints(prev => {
          const exists = prev.some(c => c.id === res.data.id || c._id === res.data._id);
          if (exists) return prev;
          return [...prev, res.data];
        });
      }
    } catch (err) {
      // Ignore not found during typing
    }
  };

  const fetchSingleComplaint = async (id) => {
    try {
      setLoading(true);
      const res = await api.get(`/complaints/${id}`);
      setComplaints([res.data]);
      setSelected(res.data);
    } catch (err) {
      console.error('Failed to fetch single complaint');
      fetchComplaints();
    } finally {
      setLoading(false);
    }
  };

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data);
    } catch (err) {
      console.error('Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  const deleteComplaint = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      fetchComplaints();
      setSelected(null);
    } catch (err) {
      alert('Delete failed');
    }
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.subject.toLowerCase().includes(search.toLowerCase()) || 
                          c.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Resolved': return <CheckCircle size={18} color="#22c55e" />;
      case 'Pending': return <Clock size={18} color="#eab308" />;
      case 'In-Progress': return <AlertCircle size={18} color="#3b82f6" />;
      case 'Assigned': return <AlertCircle size={18} color="#8b5cf6" />;
      default: return <AlertCircle size={18} color="#ef4444" />;
    }
  };

  const handleSelectComplaint = async (complaint) => {
    try {
      const id = complaint._id || complaint.id;
      const res = await api.get(`/complaints/${id}`);
      setSelected(res.data);
    } catch (err) {
      setSelected(complaint);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>My Complaints</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <input 
            type="text" className="input" placeholder="Search..." 
            style={{ width: '200px' }}
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
          <select className="input" style={{ width: '150px' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In-Progress">In-Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>Loading...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <AnimatePresence>
            {filteredComplaints.length === 0 ? (
              <div className="glass" style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--text-muted)', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '0.5rem' }}>No complaints found</h3>
                <p style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>
                  If you filed an anonymous complaint, it will not appear under your account's dashboard. <br />
                  Please enter the 11-digit Ticket ID (e.g., <b>COMP-811148</b>) in the search bar above to fetch and track it!
                </p>
              </div>
            ) : (
              filteredComplaints.map((complaint) => (
                <motion.div 
                  key={complaint._id} layoutId={complaint._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="glass" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => handleSelectComplaint(complaint)} whileHover={{ background: 'rgba(255,255,255,0.08)' }}
                >
                  <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <div style={{ width: '4px', height: '40px', background: complaint.status === 'Resolved' ? '#22c55e' : '#eab308', borderRadius: '2px' }}></div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{complaint.subject}</h3>
                      <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={12} /> {complaint.area}</span>
                        <span>{new Date(complaint.created_at).toLocaleDateString()}</span>
                        {complaint.attachments?.length > 0 && <span style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Download size={12} /> {complaint.attachments.length} Files</span>}
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.8rem', borderRadius: '20px' }}>
                      {getStatusIcon(complaint.status)}
                      <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{complaint.status}</span>
                    </div>
                    <ChevronRight size={20} color="var(--text-muted)" />
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      )}

      {/* User Details Modal with Multi-Media Gallery */}
      <AnimatePresence>
        {selected && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <motion.div layoutId={selected._id} className="glass" style={{ width: '100%', maxWidth: '800px', padding: '2.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '1.8rem', margin: 0 }}>{selected.subject}</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.8rem', borderRadius: '20px' }}>
                    {getStatusIcon(selected.status)}
                    <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{selected.status}</span>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="btn glass">Close</button>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>Attached Media ({selected.attachments?.length || 0})</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                  {selected.attachments?.map((att, i) => (
                    <div key={i} className="glass" style={{ padding: '0.5rem', textAlign: 'center' }}>
                      {att.type === 'image' ? (
                        <img src={`/uploads/${att.filename}`} alt="ev" style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '4px' }} />
                      ) : (
                        <div style={{ height: '100px', background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px' }}>
                          <Film size={24} color="var(--accent)" />
                        </div>
                      )}
                      <a href={`/uploads/${att.filename}`} download target="_blank" rel="noreferrer" style={{ display: 'block', marginTop: '0.5rem', fontSize: '0.7rem', color: 'var(--primary)' }}>Download</a>
                    </div>
                  ))}
                </div>
              </div>

              {selected.qr_code_path && (
                <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>Complaint QR Tracking Code</div>
                  <img src={`/uploads/${selected.qr_code_path}`} alt="Complaint QR" style={{ width: '130px', height: '130px', borderRadius: '4px', border: '1px solid var(--glass-border)' }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Scan QR to track ticket live.</span>
                </div>
              )}

              <div style={{ marginBottom: '2rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Description</div>
                <p style={{ lineHeight: '1.6', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px' }}>{selected.description}</p>
              </div>

              {selected.admin_response && (
                <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--primary)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    <MessageSquare size={18} /> Admin Response
                  </div>
                  <p style={{ fontSize: '0.95rem' }}>{selected.admin_response}</p>
                </div>
              )}

              {/* Investigator/Assignee Assignment */}
              {selected.assignments && selected.assignments.length > 0 && (
                <div style={{ marginBottom: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: '600' }}>Assigned Investigator</div>
                  <div className="glass" style={{ padding: '1rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{selected.assignments[0].staff_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Phone: {selected.assignments[0].staff_phone || 'N/A'}</div>
                    </div>
                    {selected.assignments[0].remarks && (
                      <div style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>"{selected.assignments[0].remarks}"</div>
                    )}
                  </div>
                </div>
              )}

              {/* Status Tracker Timeline */}
              {selected.timeline && selected.timeline.length > 0 && (
                <div style={{ marginBottom: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem', fontWeight: '600' }}>Status History & Remarks</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {selected.timeline.map((log, index) => (
                      <div key={index} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ 
                            width: '12px', 
                            height: '12px', 
                            borderRadius: '50%', 
                            background: log.status === 'Resolved' ? '#22c55e' : log.status === 'Pending' ? '#eab308' : log.status === 'In-Progress' ? '#3b82f6' : '#8b5cf6',
                            border: '2px solid rgba(255,255,255,0.2)'
                          }}></div>
                          {index < selected.timeline.length - 1 && (
                            <div style={{ width: '2px', flexGrow: 1, background: 'var(--glass-border)', margin: '4px 0', minHeight: '20px' }}></div>
                          )}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{log.status}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.updated_at}</span>
                            <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '0.1rem 0.4rem', borderRadius: '4px', color: 'var(--text-muted)' }}>by {log.updater_name} ({log.updater_role})</span>
                          </div>
                          {log.remarks && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>{log.remarks}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                <button onClick={() => deleteComplaint(selected._id)} className="btn" style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)' }}>
                  <Trash2 size={18} /> Delete Permanent
                </button>
                <button onClick={() => setSelected(null)} className="btn btn-primary">Done</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ViewComplaints;
