import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { ShieldCheck, RefreshCw } from 'lucide-react';

const AdminLogin = ({ setUser }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaText, setCaptchaText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let text = '';
    for (let i = 0; i < 5; i++) {
      text += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(text);

    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, 120, 40);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 120, 40);
      
      for(let i=0; i<30; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.2})`;
        ctx.beginPath();
        ctx.arc(Math.random()*120, Math.random()*40, Math.random()*2, 0, Math.PI*2);
        ctx.fill();
      }

      ctx.font = 'bold 24px monospace';
      ctx.fillStyle = '#818cf8';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      
      for(let i=0; i<text.length; i++) {
        ctx.save();
        ctx.translate(20 + (i * 20), 20);
        ctx.rotate((Math.random() - 0.5) * 0.4);
        ctx.fillText(text[i], 0, 0);
        ctx.restore();
      }
    }
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (captchaInput.toLowerCase() !== captchaText.toLowerCase()) {
      setError(t('invalidCaptcha') || 'Invalid Captcha');
      generateCaptcha();
      setCaptchaInput('');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/admin-login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.msg || 'Access denied. You are not an administrator.');
      generateCaptcha();
      setCaptchaInput('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '85vh', padding: '2rem 1rem' }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass" 
        style={{ padding: '2.5rem', width: '100%', maxWidth: '460px', boxShadow: 'var(--shadow)' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key="login-form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={32} color="var(--primary)" />
                Secure Admin Portal
              </h2>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Restricted access for administrators only.</p>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.8rem', borderRadius: 'var(--radius)', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Admin Email</label>
                <input 
                  type="email" 
                  className="input" 
                  placeholder="admin@example.com"
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Password</label>
                </div>
                <input 
                  type="password" 
                  className="input" 
                  placeholder="••••••••"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
              </div>

              <div style={{ marginBottom: '2rem', background: 'rgba(0,0,0,0.1)', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>Security verification</span>
                  <button 
                    type="button" 
                    onClick={generateCaptcha} 
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}
                  >
                    <RefreshCw size={12} /> Reload
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <canvas 
                    ref={canvasRef} 
                    width="120" 
                    height="40" 
                    style={{ borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)' }}
                  />
                  <input 
                    type="text" 
                    className="input" 
                    placeholder="Enter code"
                    value={captchaInput} 
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    maxLength={5}
                    required 
                    style={{ fontSize: '0.9rem', padding: '0.5rem' }}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}>
                {loading ? 'Authenticating...' : 'Secure Admin Login'}
              </button>
            </form>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
