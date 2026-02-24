import { useState, useEffect } from "react";
import { useWallet } from "../context/WalletContext";
import { NetworkGuard } from "../components/NetworkGuard";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { BadgeCheck, User, Fingerprint, Plus } from "lucide-react";
import { ethers } from "ethers";
import { useNavigate } from "react-router-dom";
import {
  DID_REGISTRY_ADDRESS,
  didABI
} from "../utils/contracts";

export function Dashboard() {
  const { account, signer, did, setDid } = useWallet();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const contractsDeployed = 
    DID_REGISTRY_ADDRESS && 
    DID_REGISTRY_ADDRESS !== "0x0000000000000000000000000000000000000000";

  useEffect(() => {
    // Load credentials from local storage
    const stored = localStorage.getItem("cyphernet_credentials");
    if (stored) {
      try {
        setCredentials(JSON.parse(stored));
      } catch (e) {
        setCredentials([]);
      }
    }
  }, []);

  const handleRegisterDID = async () => {
    if (!signer) return;
    setLoading(true);
    try {
      const contract = new ethers.Contract(DID_REGISTRY_ADDRESS, didABI, signer);
      const newDid = `did:ethr:${account}`;
      const tx = await contract.registerDID(newDid);
      await tx.wait();
      setDid(newDid);
    } catch (err) {
      console.error(err);
      alert("Failed to register DID: " + (err.reason || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <NetworkGuard>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-xl)' }}>
        
        {/* Left Column: Identify */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          <div>
            <h1 className="text-gradient">Dashboard</h1>
            <p style={{ color: 'var(--text-muted)' }}>Manage your sovereign identity.</p>
          </div>

          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
              <div style={{ 
                width: 48, height: 48, borderRadius: '50%', 
                background: 'rgba(0, 240, 255, 0.1)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center' 
              }}>
                <User color="var(--primary)" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem' }}>Identity Status</h3>
                <span style={{ fontSize: '0.9rem', color: did ? 'var(--primary)' : 'var(--text-muted)' }}>
                  {did ? 'Verified & Registered' : 'Unregistered'}
                </span>
              </div>
            </div>

            {did ? (
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>YOUR DID</p>
                <code style={{ fontFamily: 'Space Mono', color: 'var(--text-main)', wordBreak: 'break-all' }}>{did}</code>
              </div>
            ) : (
              <div style={{ textAlign: 'center' }}>
                 <p style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
                   Register a Decentralized Identifier to start managing credentials.
                 </p>
                 {contractsDeployed ? (
                   <Button onClick={handleRegisterDID} isLoading={loading} style={{ width: '100%' }}>
                     Register DID
                   </Button>
                 ) : (
                   <p style={{ color: 'var(--accent)' }}>Contracts not detected.</p>
                 )}
              </div>
            )}
          </Card>

          <Card>
            <h3 style={{ marginBottom: '16px' }}>Live Identity Log</h3>
            <div style={{ 
              background: 'black', 
              color: '#00ff00', 
              fontFamily: 'monospace', 
              fontSize: '0.8rem', 
              padding: '16px', 
              borderRadius: '8px', 
              height: '150px', 
              overflowY: 'auto' 
            }}>
              <div>&gt; Initializing CypherNet Uplink...</div>
              <div>&gt; Connected to Ganache Local</div>
              {did && <div>&gt; DID Verified: {did.slice(0, 25)}...</div>}
              {credentials.length > 0 && <div>&gt; Loaded {credentials.length} local credentials</div>}
              <div style={{ animation: 'blink 1s step-end infinite' }}>_</div>
            </div>
            <style>{`@keyframes blink { 50% { opacity: 0; } }`}</style>
          </Card>
          <Card>
            <h3 style={{ marginBottom: '16px' }}>Network Visualization</h3>
            <div style={{ 
              height: '200px', 
              background: 'var(--bg-deep)', 
              borderRadius: '8px', 
              position: 'relative', 
              overflow: 'hidden',
              border: '1px solid var(--glass-border)'
            }}>
              {/* Central Node (User) */}
              <div style={{
                position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)',
                boxShadow: '0 0 20px var(--primary)', zIndex: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <User size={20} color="black" />
              </div>

              {/* Credential Nodes */}
              {credentials.map((c, i) => {
                const angle = (i / credentials.length) * 2 * Math.PI;
                const radius = 60;
                const x = 50 + Math.cos(angle) * 30; // percentage
                const y = 50 + Math.sin(angle) * 30; // percentage
                return (
                  <div key={i} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                     {/* Line */}
                     <svg style={{ position: 'absolute', width: '100%', height: '100%' }}>
                       <line x1="50%" y1="50%" x2={`${x}%`} y2={`${y}%`} stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                     </svg>
                     {/* Node */}
                     <div style={{
                       position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)',
                       width: '12px', height: '12px', borderRadius: '50%', background: 'var(--secondary)',
                       boxShadow: '0 0 10px var(--secondary)',
                       animation: `float ${2 + i}s ease-in-out infinite`
                     }} />
                  </div>
                );
              })}
              
              {credentials.length === 0 && (
                <p style={{ position: 'absolute', top: '70%', width: '100%', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  Add credentials to see nodes
                </p>
              )}
              <style>{`@keyframes float { 0% { transform: translate(-50%, -50%) scale(1); } 50% { transform: translate(-50%, -50%) scale(1.2); } 100% { transform: translate(-50%, -50%) scale(1); } }`}</style>
            </div>
          </Card>
        </div>

        {/* Right Column: Credentials */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
            <h3>My Credentials</h3>
            <Button size="sm" variant="outline" onClick={() => navigate('/upload')}>
              <Plus size={16} /> Add New
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            {credentials.length === 0 ? (
              <Card style={{ textAlign: 'center', padding: 'var(--space-xl)', borderStyle: 'dashed' }}>
                <Fingerprint size={32} color="var(--text-dim)" style={{ marginBottom: '16px' }} />
                 <p style={{ color: 'var(--text-muted)' }}>No credentials found.</p>
                 <Button variant="ghost" size="sm" onClick={() => navigate('/upload')}>Upload one now</Button>
              </Card>
            ) : (
              credentials.map((cred, i) => (
                <Card key={i} style={{ 
                  display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                  borderLeft: '4px solid var(--secondary)'
                }}>
                  <BadgeCheck size={24} color="var(--secondary)" />
                  <div style={{ flex: 1 }}>
                     <h4 style={{ margin: 0 }}>{cred.credentialType || 'Credential'}</h4>
                     <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                       {cred.credentialId?.slice(0, 16)}...
                     </p>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

      </div>
    </NetworkGuard>
  );
}
