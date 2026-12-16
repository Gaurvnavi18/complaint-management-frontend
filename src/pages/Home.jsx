import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, BarChart3, Bot } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
  return (
    <div style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Hero Section */}
      <section style={{ textAlign: 'center', marginBottom: '8rem' }}>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: '4.5rem', fontWeight: '800', marginBottom: '1.5rem', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
        >
          Smart Complaint <br /> Management System
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '700px', margin: '0 auto 3rem' }}
        >
          Streamline your feedback process with our AI-powered platform. Fast, transparent, and built for modern organizations.
        </motion.p>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}
        >
          <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
            Start Filing Complaints
          </Link>
          <Link to="/login" className="btn glass" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
            View Demo
          </Link>
        </motion.div>
      </section>

      {/* Features Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
        <FeatureCard 
          icon={<Zap color="var(--primary)" />} 
          title="Fast Resolution" 
          desc="Automated workflows ensure your complaints reach the right department instantly."
        />
        <FeatureCard 
          icon={<Bot color="var(--secondary)" />} 
          title="AI Categorization" 
          desc="Our smart AI automatically tags and prioritizes complaints based on content."
        />
        <FeatureCard 
          icon={<BarChart3 color="var(--accent)" />} 
          title="Real-time Analytics" 
          desc="Admins get deep insights into resolution times and department performance."
        />
        <FeatureCard 
          icon={<ShieldCheck color="#22c55e" />} 
          title="Secure & Private" 
          desc="Enterprise-grade encryption for all user data and communication."
        />
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }) => (
  <motion.div 
    whileHover={{ translateY: -10 }}
    className="glass" 
    style={{ padding: '2rem', textAlign: 'left' }}
  >
    <div style={{ background: 'rgba(255,255,255,0.05)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
      {icon}
    </div>
    <h3 style={{ marginBottom: '1rem' }}>{title}</h3>
    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{desc}</p>
  </motion.div>
);

export default Home;
