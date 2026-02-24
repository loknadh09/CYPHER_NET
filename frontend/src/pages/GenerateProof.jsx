import { useState, useEffect } from "react";
import { useWallet } from "../context/WalletContext";
import { NetworkGuard } from "../components/NetworkGuard";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Lock, FileSignature, CheckCircle2, Copy } from "lucide-react";
import { ethers } from "ethers";
import {
  CREDENTIAL_VERIFIER_ADDRESS,
  credentialVerifierABI,
  ClaimType,
  CLAIM_TYPE_LABELS
} from "../utils/contracts";
import { generateProof, encodeProofToBytes, validateProofJson } from "../utils/proofGenerator";

const CRED_TYPE_TO_CLAIM = {
  Education: [ClaimType.EducationDegree, "Valid university degree"],
  Healthcare: [
    [ClaimType.HealthInsurance, "Valid health insurance"],
    [ClaimType.HealthVaccination, "Vaccination status"],
    [ClaimType.HealthAccess, "Health access permission"]
  ],
  Finance: [
    [ClaimType.FinanceKYC, "KYC verified"],
    [ClaimType.FinanceCreditScore, "Credit score range"],
    [ClaimType.FinanceIncomeBracket, "Income bracket"]
  ]
};

function getClaimOptions(cred) {
  const t = cred.credentialType;
  if (t === "Education") return [CRED_TYPE_TO_CLAIM.Education];
  if (t === "Healthcare" || t === "Finance") return CRED_TYPE_TO_CLAIM[t];
  return [];
}

export function GenerateProof() {
  const { signer } = useWallet();
  const [credentials, setCredentials] = useState([]);
  const [selected, setSelected] = useState(null);
  const [claimType, setClaimType] = useState(ClaimType.EducationDegree);
  const [issuerAddress, setIssuerAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [proofJson, setProofJson] = useState(null);
  const [proofBytesHex, setProofBytesHex] = useState("");

  const contractsDeployed =
    CREDENTIAL_VERIFIER_ADDRESS && CREDENTIAL_VERIFIER_ADDRESS !== "0x0000000000000000000000000000000000000000";

  useEffect(() => {
    const raw = localStorage.getItem("cyphernet_credentials");
    if (raw) {
      try {
        setCredentials(JSON.parse(raw));
      } catch {
        setCredentials([]);
      }
    }
  }, []);

  useEffect(() => {
    if (!selected) return;
    const opts = getClaimOptions(selected);
    if (!opts.length) return;
    const first = opts[0];
    setClaimType(Array.isArray(first) ? first[0] : first);
  }, [selected]);

  const handleGenerate = async () => {
    if (!signer) {
      setError("Wallet not connected. Please connect via the navbar.");
      return;
    }
    if (!contractsDeployed) {
      setError("Smart Contracts not configured in .env file (see README).");
      return;
    }
    if (!selected) {
      setError("Please select a credential.");
      return;
    }
    if (!issuerAddress.trim()) {
      setError("Please enter an Issuer Address.");
      return;
    }
    setError(null);
    setProofJson(null);
    setProofBytesHex("");
    setLoading(true);

    try {
      const addr = ethers.getAddress(issuerAddress.trim());
      
      // 1. Generate JSON Proof (ZKP abstraction)
      const jsonProof = generateProof(selected, addr, claimType);
      const validation = validateProofJson(jsonProof);
      if (!validation.valid) throw new Error(validation.error);
      
      setProofJson(jsonProof);

      // 2. Encode to bytes
      const encoded = encodeProofToBytes(jsonProof);
      setProofBytesHex(encoded);

      // 3. Optional: Auto-verify just to check if it works (view only) or real tx?
      // The original Code did a real transaction. Let's do that for the "WOW" effect.
      const verifier = new ethers.Contract(CREDENTIAL_VERIFIER_ADDRESS, credentialVerifierABI, signer);
      const tx = await verifier.verifyProof(encoded);
      await tx.wait();

    } catch (e) {
      console.error(e);
      if (e.code === 4001) setError("Transaction rejected.");
      else if (e.message?.includes("InvalidIssuer")) setError("Issuer addr not trusted in registry.");
      else setError(e.message || "Proof generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const opts = selected ? getClaimOptions(selected) : [];
  const claimOptions = Array.isArray(opts[0]) ? opts : opts.map(o => [o, CLAIM_TYPE_LABELS[o]]);

  return (
    <NetworkGuard>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <h1 className="text-gradient" style={{ marginBottom: '16px' }}>Generate Proof</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
          Create a zero-knowledge proof from your credentials to verify claims without revealing data.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 1fr', gap: 'var(--space-xl)' }}>
          
          {/* Configuration Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <Card>
              <h3 style={{ marginBottom: '24px' }}>Proof Configuration</h3>
              
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Select Credential
                </label>
                <select 
                  style={{ 
                    width: '100%', padding: '10px', borderRadius: '6px', 
                    background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--glass-border)' 
                  }}
                  onChange={(e) => {
                    const i = parseInt(e.target.value);
                    setSelected(i >= 0 ? credentials[i] : null);
                  }}
                >
                  <option value={-1}>— Select from Wallet —</option>
                  {credentials.map((c, i) => (
                    <option key={i} value={i}>{c.credentialType} - {c.credentialId.slice(0, 8)}...</option>
                  ))}
                </select>
              </div>

               <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Claim to Verify
                </label>
                <select 
                  disabled={!selected}
                  style={{ 
                    width: '100%', padding: '10px', borderRadius: '6px', 
                    background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--glass-border)',
                    opacity: selected ? 1 : 0.5
                  }}
                  value={claimType}
                  onChange={(e) => setClaimType(parseInt(e.target.value))}
                >
                  {claimOptions.map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>

               <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Issuer Address (Trusted)
                </label>
                <input 
                  type="text" 
                  placeholder="0x..."
                  value={issuerAddress}
                  onChange={(e) => setIssuerAddress(e.target.value)}
                  style={{ 
                    width: '100%', padding: '10px', borderRadius: '6px', 
                    background: 'var(--bg-deep)', color: 'var(--text-main)', border: '1px solid var(--glass-border)' 
                  }}
                />
              </div>

              {error && <p style={{ color: '#ff4d4d', marginBottom: '16px', fontSize: '0.9rem' }}>{error}</p>}

              <Button 
                onClick={handleGenerate} 
                disabled={loading || !selected} 
                isLoading={loading}
                style={{ width: '100%' }}
              >
                <Lock size={16} /> Generate & Verify
              </Button>
            </Card>
          </div>

          {/* Results Panel */}
          <div>
            {!proofJson ? (
              <div style={{ 
                height: '100%', border: '2px dashed var(--glass-border)', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <FileSignature size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                  <p>Proof output will appear here</p>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <Card style={{ borderColor: 'var(--primary)', background: 'rgba(0, 240, 255, 0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                     <CheckCircle2 color="var(--primary)" />
                     <h3 style={{ color: 'var(--primary)' }}>Proof Verified On-Chain</h3>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Your zero-knowledge proof was successfully generated and verified by the smart contract.
                  </p>
                </Card>

                <Card>
                  <h3>Proof Payload</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    Copy these bytes to verify in the Verifier Dashboard.
                  </p>
                  <div style={{ 
                    background: 'var(--bg-deep)', padding: '12px', borderRadius: '6px', 
                    fontFamily: 'monospace', fontSize: '0.8rem', wordBreak: 'break-all',
                    maxHeight: '100px', overflowY: 'auto', marginBottom: '12px'
                  }}>
                    {proofBytesHex}
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => navigator.clipboard.writeText(proofBytesHex)}>
                    <Copy size={14} /> Copy to Clipboard
                  </Button>
                </Card>

                <Card>
                   <details>
                      <summary style={{ cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>View JSON Structure</summary>
                      <pre style={{ 
                        marginTop: '12px', padding: '12px', background: 'var(--bg-deep)', 
                        borderRadius: '6px', fontSize: '0.75rem', overflowX: 'auto' 
                      }}>
                        {JSON.stringify(proofJson, null, 2)}
                      </pre>
                   </details>
                </Card>
              </div>
            )}
          </div>

        </div>
      </div>
    </NetworkGuard>
  );
}
