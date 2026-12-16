import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { UserPlus, Mail, Phone, Lock, KeyRound, ArrowLeft, RefreshCw } from 'lucide-react';

const Register = ({ setUser }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', secretKey: '' });
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  // Generate local alphanumeric CAPTCHA
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
    setCaptchaInput('');
    drawCaptcha(code);
  };

  const drawCaptcha = (code) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    ctx.fillStyle = '#6366f1';
    ctx.font = 'bold 24px Courier New';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < code.length; i++) {
      const char = code[i];
      const x = 12 + i * 20;
      const y = canvas.height / 2 + (Math.random() * 8 - 4);
      const angle = (Math.random() * 30 - 15) * Math.PI / 180;
      
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }

    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = 'rgba(236, 72, 153, 0.3)';
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      generateCaptcha();
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    if (captchaInput.toLowerCase() !== captchaCode.toLowerCase()) {
      setError('CAPTCHA code is incorrect! Please try again.');
      generateCaptcha();
      return;
    }

    setLoading(true);

    try {
      // 1. Register the user
      await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: 'user',
        secretKey: formData.secretKey
      });

      // 2. Perform automatic login immediately
      const isAdmin = formData.secretKey === 'AdminSecret2026';
      const isStaff = formData.secretKey === 'StaffSecret2026';
      const isStaffOrAdmin = isAdmin || isStaff;
      const loginEndpoint = isStaffOrAdmin ? '/auth/admin-login' : '/auth/login';
      const loginRes = await api.post(loginEndpoint, {
        email: formData.email,
        password: formData.password
      });

      // 3. Save session info
      localStorage.setItem('token', loginRes.data.token);
      localStorage.setItem('user', JSON.stringify(loginRes.data.user));
      
      if (setUser) {
        setUser(loginRes.data.user);
      }

      setSuccess('Account created and logged in successfully! Redirecting...');
      setTimeout(() => {
        if (isStaffOrAdmin) {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.msg || 'Registration failed.');
      generateCaptcha();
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
        style={{ padding: '2.5rem', width: '100%', maxWidth: '500px', boxShadow: 'var(--shadow)' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <UserPlus size={32} color="var(--primary)" />
            {t('regTitle')}
          </h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{t('regSubtitle')}</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.8rem', borderRadius: 'var(--radius)', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
            {error}
          </div>
        )}
        
        {success && (
          <div style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', padding: '0.8rem', borderRadius: 'var(--radius)', border: '1px solid rgba(34, 197, 94, 0.2)', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('fullName')}</label>
            <input 
              type="text" 
              className="input" 
              placeholder="John Doe"
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
              required 
            />
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('emailAddr')}</label>
            <input 
              type="email" 
              className="input" 
              placeholder="john@example.com"
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              required 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('password')}</label>
              <input 
                type="password" 
                className="input" 
                placeholder="••••••••"
                value={formData.password} 
                onChange={(e) => setFormData({...formData, password: e.target.value})} 
                required 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Confirm</label>
              <input 
                type="password" 
                className="input" 
                placeholder="••••••••"
                value={formData.confirmPassword} 
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} 
                required 
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Admin Access Key (Optional)</label>
            <input 
              type="password" 
              className="input" 
              placeholder="Enter secret key for admin access"
              value={formData.secretKey} 
              onChange={(e) => setFormData({...formData, secretKey: e.target.value})} 
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>(Leave blank if you are registering as a regular user)</p>
          </div>

          {/* Captcha Section */}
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
                placeholder={t('lblCaptcha')}
                value={captchaInput} 
                onChange={(e) => setCaptchaInput(e.target.value)}
                maxLength={5}
                required 
                style={{ fontSize: '0.9rem', padding: '0.5rem' }}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}>
            {loading ? 'Creating Account...' : t('btnSubmitReg')}
          </button>
        </form>

        <p style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          {t('haveAccount')} <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>{t('btnLoginLink')}</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
