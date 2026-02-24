import { useWallet } from "../context/WalletContext";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { AlertTriangle, Wallet } from "lucide-react";

export function NetworkGuard({ children, requireWallet = true }) {
  const { account, isGanache, switchToGanache, connect } = useWallet();

  if (requireWallet && !account) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '48px' }}>
        <Card style={{ textAlign: "center", padding: "48px 32px", maxWidth: '400px', width: '100%' }}>
          <Wallet size={48} className="text-secondary" style={{ marginBottom: '16px', opacity: 0.8 }} />
          <h3 style={{ marginBottom: '8px' }}>Connect Wallet</h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>
            Connect MetaMask to access this secure zone.
          </p>
          <Button onClick={connect} style={{ width: '100%' }}>
            Connect MetaMask
          </Button>
        </Card>
      </div>
    );
  }

  if (requireWallet && account && !isGanache) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '48px' }}>
        <Card style={{ 
          textAlign: "center", 
          padding: "32px", 
          maxWidth: '480px', 
          borderColor: 'var(--accent)',
          background: 'rgba(255, 0, 85, 0.05)'
        }}>
          <AlertTriangle size={36} color="var(--accent)" style={{ marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '8px', color: 'var(--accent)' }}>Wrong Network</h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>
            CypherNet runs on a local Ganache environment. Please switch networks.
          </p>
          <Button variant="outline" onClick={switchToGanache} style={{ width: '100%', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            Switch to Ganache
          </Button>
        </Card>
      </div>
    );
  }

  return children;
}
