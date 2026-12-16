import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { ShieldCheck, RefreshCw, KeyRound, Mail, Sparkles } from 'lucide-react';

const Login = ({ setUser }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  // Forgot password states
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1 = enter email, 2 = enter otp and new password
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotError, setForgotError] = useState('');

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

    // Background styling
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw some random noise lines
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    // Draw CAPTCHA text with varying rotations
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

    // Random noise dots
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = 'rgba(236, 72, 153, 0.3)';
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  useEffect(() => {
    generateCaptcha();
  }, [showForgot]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Captcha validation
    if (captchaInput.toLowerCase() !== captchaCode.toLowerCase()) {
      setError('CAPTCHA code is incorrect! Please try again.');
      generateCaptcha();
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.msg || 'Invalid credentials');
      generateCaptcha();
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');
    try {
      const res = await api.post('/forgot-password', { email: forgotEmail });
      const otpCode = res.data.otp;
      if (otpCode) {
        setForgotSuccess(`Simulated Email: Your Reset OTP is ${otpCode}`);
        setForgotOtp(otpCode);
      } else {
        setForgotSuccess(t('resetCodePrompt'));
      }
      setForgotStep(2);
    } catch (err) {
      setForgotError(err.response?.data?.msg || 'Error sending password reset request');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');
    try {
      await api.post('/reset-password', { 
        email: forgotEmail, 
        otp: forgotOtp, 
        password: newPassword 
      });
      setForgotSuccess('Password updated successfully! You can now log in.');
      setTimeout(() => {
        setShowForgot(false);
        setForgotStep(1);
        setForgotEmail('');
        setForgotOtp('');
        setNewPassword('');
        setForgotSuccess('');
      }, 2500);
    } catch (err) {
      setForgotError(err.response?.data?.msg || 'Verification failed. Double check OTP.');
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
          {!showForgot ? (
            <motion.div
              key="login-form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '2rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <ShieldCheck size={32} color="var(--primary)" />
                  {t('loginWelcome')}
                </h2>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{t('loginSubtitle')}</p>
              </div>

              {error && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.8rem', borderRadius: 'var(--radius)', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('emailAddr')}</label>
                  <input 
                    type="email" 
                    className="input" 
                    placeholder="Enter email"
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                  />
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <label style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('password')}</label>
                    <button 
                      type="button" 
                      onClick={() => { setShowForgot(true); setForgotStep(1); }} 
                      style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '500' }}
                    >
                      {t('forgotPassLink')}
                    </button>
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
                  {loading ? 'Authenticating...' : t('btnSubmitLogin')}
                </button>
              </form>
              
              <p style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {t('noAccount')} <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>{t('btnRegisterLink')}</Link>
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="forgot-form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.75rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <KeyRound size={28} color="var(--secondary)" />
                  {t('forgotTitle')}
                </h2>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{t('forgotSubtitle')}</p>
              </div>

              {forgotError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.8rem', borderRadius: 'var(--radius)', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
                  {forgotError}
                </div>
              )}
              {forgotSuccess && (
                <div style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', padding: '0.8rem', borderRadius: 'var(--radius)', border: '1px solid rgba(34, 197, 94, 0.2)', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
                  {forgotSuccess}
                </div>
              )}

              {forgotStep === 1 ? (
                <form onSubmit={handleSendResetCode}>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('emailAddr')}</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="email" 
                        className="input" 
                        placeholder="your@email.com"
                        value={forgotEmail} 
                        onChange={(e) => setForgotEmail(e.target.value)} 
                        required 
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', marginBottom: '1rem' }}>
                    {t('btnSendReset')}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword}>
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('lblEnterResetOtp')}</label>
                    <input 
                      type="text" 
                      className="input" 
                      placeholder="6-Digit Code"
                      value={forgotOtp} 
                      onChange={(e) => setForgotOtp(e.target.value)} 
                      maxLength={6}
                      required 
                    />
                  </div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('lblNewPass')}</label>
                    <input 
                      type="password" 
                      className="input" 
                      placeholder="Enter new strong password"
                      value={newPassword} 
                      onChange={(e) => setNewPassword(e.target.value)} 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', marginBottom: '1rem' }}>
                    {t('btnResetSubmit')}
                  </button>
                </form>
              )}

              <button 
                type="button" 
                onClick={() => setShowForgot(false)} 
                className="btn glass" 
                style={{ width: '100%', justifyContent: 'center', padding: '0.85rem' }}
              >
                Cancel
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default Login;
