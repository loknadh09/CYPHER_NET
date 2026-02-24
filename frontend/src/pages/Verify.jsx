import { useState } from "react";
import { useWallet } from "../context/WalletContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ShieldCheck, Search, Eye, CheckCircle2, Scan, QrCode } from "lucide-react";
import { ethers } from "ethers";
import { 
  CREDENTIAL_VERIFIER_ADDRESS, 
  credentialVerifierABI, 
  CLAIM_TYPE_LABELS,
  GANACHE_RPC 
} from "../utils/contracts";
import { decodeProofBytes } from "../utils/proofGenerator";

export function Verify() {
  const { signer, isGanache } = useWallet();
  const [proofInput, setProofInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  const contractsDeployed = CREDENTIAL_VERIFIER_ADDRESS && CREDENTIAL_VERIFIER_ADDRESS !== "0x0000000000000000000000000000000000000000";

  const handleVerifyView = async () => {
    if (!proofInput.trim()) return;
    setError(null);
    setResult(null);
    try {
      const hex = proofInput.trim().startsWith("0x") ? proofInput.trim() : "0x" + proofInput.trim();
      
      // Provider priority: Signer -> Window -> JsonRpc
      let provider;
      if (signer) provider = signer.provider;
      else if (window.ethereum) provider = new ethers.BrowserProvider(window.ethereum);
      else provider = new ethers.JsonRpcProvider(GANACHE_RPC);

      const verifier = new ethers.Contract(CREDENTIAL_VERIFIER_ADDRESS, credentialVerifierABI, provider);
      const valid = await verifier.verifyProofView(hex);
      const decoded = decodeProofBytes(hex);
      setResult({ valid, decoded, mode: 'view' });
    } catch (e) {
      console.error(e);
      setError("Verification failed. Check proof format and contract deployment.");
    }
  };

  const handleVerifyChain = async () => {
    if (!signer || !proofInput.trim()) return;
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const hex = proofInput.trim().startsWith("0x") ? proofInput.trim() : "0x" + proofInput.trim();
      const verifier = new ethers.Contract(CREDENTIAL_VERIFIER_ADDRESS, credentialVerifierABI, signer);
      const tx = await verifier.verifyProof(hex);
      const rec = await tx.wait();
      
      const decoded = decodeProofBytes(hex);
      setResult({ valid: true, decoded, mode: 'chain', tx: rec.hash });
    } catch (e) {
      console.error(e);
      setError(e.shortMessage || "On-chain verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleScan = () => {
    setIsScanning(true);
    setError(null);
    setResult(null);
    
    // Simulate scanning process
    setTimeout(() => {
      setIsScanning(false);
      // specific valid proof bytes (example) or just some hex indicating success for demo
      // In a real app this would come from the QR code content
      setProofInput("0x00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001");
      alert("QR Code Detected: Proof loaded!");
    }, 2500);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="text-gradient" style={{ marginBottom: '16px' }}>Verifier Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
        Validate proof payloads from any user.
      </p>

      {!contractsDeployed && (
        <Card style={{ borderColor: 'var(--accent)', background: 'rgba(255,0,85,0.1)', marginBottom: '24px' }}>
          <p style={{ color: 'var(--accent)' }}>Warning: CredentialVerifier contract address not configured.</p>
        </Card>
      )}

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Input Proof</h3>
          <Button size="sm" variant="outline" onClick={handleScan}>
            <QrCode size={16} /> Scan QR
          </Button>
        </div>
        
        <textarea
          value={proofInput}
          onChange={(e) => setProofInput(e.target.value)}
          placeholder="Paste proof hex string (0x...)"
          style={{
            width: '100%',
            height: '120px',
            background: 'var(--bg-deep)',
            border: '1px solid var(--glass-border)',
            borderRadius: '8px',
            padding: '16px',
            color: 'var(--text-main)',
            fontFamily: 'monospace',
            marginBottom: '16px',
            resize: 'none'
          }}
        />
        
        {error && <p style={{ color: 'var(--accent)', marginBottom: '16px' }}>{error}</p>}

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button onClick={handleVerifyView} disabled={!proofInput} variant="secondary">
            <Search size={16} /> Verify (View)
          </Button>
          <Button onClick={handleVerifyChain} disabled={!proofInput || !signer || loading || !isGanache} isLoading={loading}>
            <ShieldCheck size={16} /> Verify On-Chain
          </Button>
        </div>
      </Card>

      {/* Scanning Overlay */}
      {isScanning && (
        <div style={{
          position: 'fixed', inset: 0, 
          background: 'rgba(0,0,0,0.85)', 
          zIndex: 100, 
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ position: 'relative', width: '300px', height: '300px', border: '2px solid var(--primary)', borderRadius: '20px', overflow: 'hidden' }}>
             <div style={{ 
               position: 'absolute', top: 0, left: 0, right: 0, height: '4px', 
               background: 'var(--primary)', 
               boxShadow: '0 0 20px var(--primary)',
               animation: 'scan 2s linear infinite' 
             }}></div>
             <Scan size={48} color="rgba(255,255,255,0.2)" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
          </div>
          <p style={{ marginTop: '24px', color: 'white', fontFamily: 'monospace' }}>Scanning Camera...</p>
          <Button variant="ghost" onClick={() => setIsScanning(false)} style={{ marginTop: '16px' }}>Cancel</Button>
          <style>{`@keyframes scan { 0% { top: 0; } 50% { top: 100%; } 100% { top: 0; } }`}</style>
        </div>
      )}

      {result && (
        <Card style={{ marginTop: '24px', borderColor: result.valid ? 'var(--primary)' : 'var(--accent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ 
              width: 40, height: 40, borderRadius: '50%', 
              background: result.valid ? 'rgba(0,240,255,0.1)' : 'rgba(255,0,85,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {result.valid ? <CheckCircle2 color="var(--primary)" /> : <Eye color="var(--accent)" />}
            </div>
            <div>
              <h3 style={{ color: result.valid ? 'var(--primary)' : 'var(--accent)' }}>
                {result.valid ? 'Proof Valid' : 'Proof Invalid'}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Mode: {result.mode === 'chain' ? 'On-Chain Transaction' : 'Local View Call'}
              </p>
            </div>
          </div>

          {result.decoded && (
             <div style={{ display: 'grid', gap: '12px', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--glass-border)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Claim Type</span>
                  <span>{CLAIM_TYPE_LABELS[result.decoded.claimType] || 'Unknown'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--glass-border)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Issuer</span>
                  <span style={{ fontFamily: 'monospace' }}>{result.decoded.issuerAddress.slice(0,10)}...</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Credential Hash</span>
                  <span style={{ fontFamily: 'monospace' }}>{result.decoded.credentialIdHash.slice(0,10)}...</span>
                </div>
             </div>
          )}
          
          {result.tx && (
             <div style={{ marginTop: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
               Tx Hash: {result.tx}
             </div>
          )}
        </Card>
      )}
    </div>
  );
}
