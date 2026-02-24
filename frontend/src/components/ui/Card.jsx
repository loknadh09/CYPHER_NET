import { motion } from 'framer-motion';
import clsx from 'clsx';

export function Card({ children, className, ...props }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={clsx('glass-panel', className)}
      style={{ padding: 'var(--space-lg)' }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
