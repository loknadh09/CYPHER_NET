import { Link, useLocation } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import { Button } from './ui/Button';
import { Shield, Wallet, LayoutGrid, Upload, Eye } from 'lucide-react';
import styles from './Navbar.module.css';
import { motion } from 'framer-motion';

export function Navbar() {
  const { account, connect, disconnect, isConnecting, did } = useWallet();
  const location = useLocation();

  const handleConnect = () => {
    if (account) disconnect();
    else connect();
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
    { label: 'Upload', path: '/upload', icon: Upload },
    { label: 'Proof', path: '/proof', icon: Shield },
    { label: 'Verify', path: '/verify', icon: Eye },
  ];

  return (
    <motion.nav 
      className={styles.navbar}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
    >
      <div className={styles.logoContainer}>
        <Link to="/" className={styles.logo}>
          <Shield className={styles.logoIcon} size={28} />
          <span>CypherNet</span>
        </Link>
      </div>

      <div className={styles.links}>
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path}
              className={`${styles.link} ${isActive ? styles.active : ''}`}
            >
              <item.icon size={18} />
              {item.label}
              {isActive && (
                <motion.div 
                  layoutId="nav-underline" 
                  className={styles.underline} 
                />
              )}
            </Link>
          );
        })}
      </div>

      <div className={styles.actions}>
        <Button 
          variant={account ? 'outline' : 'primary'}
          onClick={handleConnect}
          isLoading={isConnecting}
          className={styles.walletBtn}
        >
          <Wallet size={18} />
          {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Connect Wallet'}
        </Button>
      </div>
    </motion.nav>
  );
}
