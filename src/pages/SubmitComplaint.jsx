import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { Send, Upload, X, FileText, Film, Image as ImageIcon, MapPin, EyeOff, ShieldAlert, CheckCircle } from 'lucide-react';

const SubmitComplaint = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    subject: '', 
    category: 'General', 
    description: '', 
    location: '', 
    contact: '', 
    area: 'Central',
    priority: 'Medium',
    is_anonymous: false,
    latitude: null,
    longitude: null
  });
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [submittedId, setSubmittedId] = useState('');
  const [geoFetching, setGeoFetching] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map(file => {
      let type = 'document';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type.startsWith('video/')) type = 'video';
      
      return {
        file,
        preview: type === 'image' ? URL.createObjectURL(file) : null,
        type,
        name: file.name
      };
    });
    setAttachments([...attachments, ...newAttachments]);
  };

  const removeAttachment = (index) => {
    const updated = [...attachments];
    if (updated[index].preview) {
      URL.revokeObjectURL(updated[index].preview);
    }
    updated.splice(index, 1);
    setAttachments(updated);
  };

  const fetchGeoLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setGeoFetching(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }));
        setGeoFetching(false);
      },
      (error) => {
        console.error("Geolocation fetch error: ", error);
        alert("Could not retrieve geolocation. Please make sure location access is allowed.");
        setGeoFetching(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    const data = new FormData();
    data.append('subject', formData.subject);
    data.append('description', formData.description);
    data.append('location', formData.location);
    data.append('contact', formData.contact);
    data.append('area', formData.area);
    data.append('category', formData.category);
    data.append('priority', formData.priority);
    data.append('is_anonymous', formData.is_anonymous);
    
    if (formData.latitude !== null) {
      data.append('latitude', formData.latitude);
    }
    if (formData.longitude !== null) {
      data.append('longitude', formData.longitude);
    }
    
    attachments.forEach(att => {
      data.append('files', att.file);
    });

    try {
      const res = await api.post('/complaints', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSubmittedId(res.data.id);
      setMessage(t('subSuccess'));
      setFormData({ 
        subject: '', 
        category: 'General', 
        description: '', 
        location: '', 
        contact: '', 
        area: 'Central',
        priority: 'Medium',
        is_anonymous: false,
        latitude: null,
        longitude: null
      });
      setAttachments([]);
    } catch (err) {
      setMessage('Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '2rem auto', padding: '0 1rem' }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="glass" 
        style={{ padding: '2.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}
      >
        <AnimatePresence mode="wait">
          {submittedId ? (
            <motion.div 
              key="success-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{ textAlign: 'center', padding: '2rem 1rem' }}
            >
              <CheckCircle size={64} color="#22c55e" style={{ margin: '0 auto 1.5rem auto' }} />
              <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>{t('subSuccess')}</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                Your complaint has been logged and assigned the unique identifier below:
              </p>
              <div style={{ background: 'rgba(0,0,0,0.15)', border: '1px solid var(--glass-border)', padding: '1.25rem', borderRadius: '12px', display: 'inline-block', marginBottom: '2rem' }}>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Complaint Ticket ID</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '1px' }}>{submittedId}</span>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className="btn btn-primary" onClick={() => navigate(`/view-complaints?id=${submittedId}`)}>
                  Track Complaint Status
                </button>
                <button className="btn glass" onClick={() => setSubmittedId('')}>
                  File Another Complaint
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="form-container">
              <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Send size={24} color="var(--primary)" />
                {t('subTitle')}
              </h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>File your issue with location address, attachments, and real-time mapping coordinates.</p>

              {message && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '1.5rem', textAlign: 'center' }}>
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('subSubject')}</label>
                  <input 
                    type="text" 
                    className="input" 
                    placeholder="Enter short, descriptive headline" 
                    value={formData.subject} 
                    onChange={(e) => setFormData({...formData, subject: e.target.value})} 
                    required 
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('subCategory')}</label>
                    <select className="input" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                      <option value="General">General</option>
                      <option value="Technical">Technical</option>
                      <option value="Billing">Billing</option>
                      <option value="Service">Service</option>
                      <option value="Sanitation">Sanitation</option>
                      <option value="Security">Security</option>
                      <option value="Infrastructure">Infrastructure</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('subArea')}</label>
                    <select className="input" value={formData.area} onChange={(e) => setFormData({...formData, area: e.target.value})}>
                      <option value="Central">Central</option>
                      <option value="North Zone">North Zone</option>
                      <option value="South Zone">South Zone</option>
                      <option value="East Zone">East Zone</option>
                      <option value="West Zone">West Zone</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('subPriority')}</label>
                    <select className="input" value={formData.priority} onChange={(e) => setFormData({...formData, priority: e.target.value})}>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Emergency">Emergency 🚨</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('subLoc')}</label>
                    <input 
                      type="text" 
                      className="input" 
                      placeholder="e.g. 12th St, near park" 
                      value={formData.location} 
                      onChange={(e) => setFormData({...formData, location: e.target.value})} 
                      required 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('subContact')}</label>
                    <input 
                      type="text" 
                      className="input" 
                      placeholder="Email or phone details" 
                      value={formData.contact} 
                      onChange={(e) => setFormData({...formData, contact: e.target.value})} 
                      required 
                    />
                  </div>
                </div>

                {/* Geolocation Section */}
                <div style={{ marginBottom: '1.5rem', background: 'rgba(0,0,0,0.1)', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--glass-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={16} color="var(--primary)" />
                      {t('subGeo')}
                    </span>
                    <button 
                      type="button" 
                      onClick={fetchGeoLocation}
                      disabled={geoFetching}
                      className="btn" 
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', border: '1px solid var(--primary)' }}
                    >
                      {geoFetching ? 'Locating...' : 'Fetch Location'}
                    </button>
                  </div>
                  
                  {formData.latitude && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }} 
                      animate={{ opacity: 1, height: 'auto' }}
                      style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#22c55e', background: 'rgba(34, 197, 94, 0.05)', padding: '0.5rem', borderRadius: '6px', border: '1px dashed rgba(34, 197, 94, 0.2)' }}
                    >
                      Latitude: <b>{formData.latitude.toFixed(6)}</b> | Longitude: <b>{formData.longitude.toFixed(6)}</b> (GPS Lock Verified)
                    </motion.div>
                  )}
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('subDesc')}</label>
                  <textarea 
                    className="input" 
                    rows="4" 
                    placeholder="Provide full description of the issue..." 
                    value={formData.description} 
                    onChange={(e) => setFormData({...formData, description: e.target.value})} 
                    style={{ resize: 'vertical' }} 
                    required
                  />
                </div>

                {/* Mode Options */}
                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', padding: '0.5rem 0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                    <input 
                      type="checkbox" 
                      checked={formData.is_anonymous} 
                      onChange={(e) => setFormData({...formData, is_anonymous: e.target.checked})} 
                      style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
                    />
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <EyeOff size={14} color="var(--text-muted)" />
                      {t('subAnonymous')}
                    </span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                    <input 
                      type="checkbox" 
                      checked={formData.priority === 'Emergency'} 
                      onChange={(e) => setFormData({...formData, priority: e.target.checked ? 'Emergency' : 'Medium'})} 
                      style={{ width: '16px', height: '16px', accentColor: 'var(--secondary)' }}
                    />
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <ShieldAlert size={14} color="var(--secondary)" />
                      {t('subEmergency')}
                    </span>
                  </label>
                </div>

                {/* Upload Section */}
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('subUpload')}</label>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*,video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" 
                    multiple 
                    style={{ display: 'none' }} 
                  />
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                    {attachments.map((att, index) => (
                      <div key={index} style={{ position: 'relative', height: '100px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.02)' }}>
                        {att.type === 'image' ? (
                          <img src={att.preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : att.type === 'video' ? (
                          <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0.5rem' }}>
                            <Film size={24} color="var(--primary)" />
                            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.25rem', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', width: '100%' }}>{att.name}</span>
                          </div>
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0.5rem' }}>
                            <FileText size={24} color="var(--secondary)" />
                            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.25rem', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', width: '100%' }}>{att.name}</span>
                          </div>
                        )}
                        <button 
                          type="button" 
                          onClick={() => removeAttachment(index)} 
                          style={{ position: 'absolute', top: '2px', right: '2px', background: 'rgba(239, 68, 68, 0.8)', color: 'white', border: 'none', borderRadius: '4px', padding: '2px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current.click()} 
                      style={{ height: '100px', border: '1px dashed var(--glass-border)', background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <Upload size={20} />
                      <span style={{ fontSize: '0.7rem', marginTop: '0.5rem' }}>Add Documents</span>
                    </button>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Supported formats: Images (PNG/JPG), Videos (MP4/MOV), and Documents (PDF, Docx, Text).</p>
                </div>

                <button 
                  type="submit" 
                  disabled={loading} 
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '1rem', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  {loading ? 'Uploading Files & Submitting...' : <><Send size={18} /> {t('btnSubmitComplaint')}</>}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default SubmitComplaint;
