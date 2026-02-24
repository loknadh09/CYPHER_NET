import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ShieldCheck, FileKey, Share2, Sparkles } from 'lucide-react';
import styles from './Landing.module.css';
import { motion } from 'framer-motion';

export function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: ShieldCheck,
      title: "Self-Sovereign",
      desc: "You own your identity. No central database. Your keys, your data."
    },
    {
      icon: FileKey,
      title: "Privacy First",
      desc: "Zero-Knowledge compatible proofs. Verify age or income without revealing the exact data."
    },
    {
      icon: Share2,
      title: "Universal Trust",
      desc: "Verifiable credentials signed by trusted issuers on Ethereum."
    }
  ];

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={styles.heroContent}
        >
          <div style={{ marginBottom: '24px', position: 'relative', display: 'inline-block' }}>
            <div style={{ 
              width: '80px', height: '80px', borderRadius: '24px', 
              background: 'linear-gradient(135deg, rgba(0,240,255,0.1), rgba(0,0,0,0))',
              border: '1px solid var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 30px var(--primary-glow)'
            }}>
              <ShieldCheck size={48} color="var(--primary)" />
            </div>
            <div style={{
              position: 'absolute', top: '-10px', right: '-10px',
              animation: 'spin 10s linear infinite'
            }}>
              <Sparkles size={24} color="var(--secondary)" />
            </div>
          </div>

          <h1 className={styles.title} style={{ fontSize: '4rem', letterSpacing: '-0.05em', textTransform: 'uppercase' }}>
            Cypher<span className="text-gradient">Net</span>
          </h1>
          
          <div style={{ 
            fontSize: '0.9rem', letterSpacing: '0.3em', color: 'var(--secondary)', 
            fontWeight: 600, textTransform: 'uppercase', marginBottom: '24px',
            borderBottom: '2px solid var(--glass-border)', display: 'inline-block', paddingBottom: '8px'
          }}>
            Identity Redefined
          </div>

          <p className={styles.subtitle} style={{ maxWidth: '600px', margin: '0 auto 32px' }}>
            <span style={{ color: 'white', fontSize: '1.2rem', display: 'block', marginBottom: '16px' }}>
              Your Identity, <strong>Your Control.</strong>
            </span>
            <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>
              CypherNet is a Self-Sovereign Identity protocol using Zero-Knowledge Proofs to verify credentials without compromising privacy.
            </span>
          </p>

          <div className={styles.ctaGroup}>
            <Button size="lg" onClick={() => navigate('/dashboard')} style={{ minWidth: '160px' }}>
              Launch App
            </Button>
            <Button size="lg" variant="secondary" onClick={() => window.open('https://github.com', '_blank')} style={{ minWidth: '160px' }}>
              View Docs
            </Button>
          </div>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </motion.div>
      </section>

      <section className={styles.features}>
        {features.map((f, i) => (
          <Card key={i} className={styles.featureCard}>
            <div className={styles.iconWrapper}>
              <f.icon size={32} color="var(--primary)" />
            </div>
            <h3 className={styles.featureTitle}>{f.title}</h3>
            <p className={styles.featureDesc}>{f.desc}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
