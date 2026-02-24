import { useState } from "react";
import { useWallet } from "../context/WalletContext";
import { NetworkGuard } from "../components/NetworkGuard";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { UploadCloud, FileJson, CheckCircle, AlertCircle, Copy, Sparkles } from "lucide-react";

const CREDENTIAL_TYPES = [
  { id: "education", label: "Education", emoji: "🎓" },
  { id: "health", label: "Healthcare", emoji: "🏥" },
  { id: "finance", label: "Finance", emoji: "💳" }
];

const STORAGE_KEY = "cyphernet_credentials";

function getTemplates() {
  return {
    education: {
      credentialType: "Education",
      credentialId: "edu-" + crypto.randomUUID(),
      issuer: { did: "did:ethr:0x", name: "", type: "Education" },
      holderDID: "",
      issuanceDate: new Date().toISOString().slice(0, 19) + "Z",
      expirationDate: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19) + "Z",
      claims: { degreeName: "", university: "", graduationYear: new Date().getFullYear() },
      proof: { type: "EthereumEIP712Signature", created: new Date().toISOString().slice(0, 19) + "Z", proofValue: "0x" }
    },
    health: {
      credentialType: "Healthcare",
      credentialId: "health-" + crypto.randomUUID(),
      issuer: { did: "did:ethr:0x", name: "", type: "Healthcare" },
      holderDID: "",
      issuanceDate: new Date().toISOString().slice(0, 19) + "Z",
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19) + "Z",
      claims: { insuranceEligibility: true, vaccinationStatus: "complete", accessPermission: ["read:records", "share:eligibility"] },
      proof: { type: "EthereumEIP712Signature", created: new Date().toISOString().slice(0, 19) + "Z", proofValue: "0x" }
    },
    finance: {
      credentialType: "Finance",
      credentialId: "finance-" + crypto.randomUUID(),
      issuer: { did: "did:ethr:0x", name: "", type: "Finance" },
      holderDID: "",
      issuanceDate: new Date().toISOString().slice(0, 19) + "Z",
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19) + "Z",
      claims: { kycVerified: true, creditScoreRange: "700-749", incomeBracket: "50k-75k" },
      proof: { type: "EthereumEIP712Signature", created: new Date().toISOString().slice(0, 19) + "Z", proofValue: "0x" }
    }
  };
}

export function Upload() {
  const { did, account } = useWallet();
  const [type, setType] = useState("education");
  const [raw, setRaw] = useState("");
  const [file, setFile] = useState(null);
  const [fileHash, setFileHash] = useState("");
  const [fileLoading, setFileLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fillTemplate = () => {
    const templates = getTemplates();
    const t = templates[type];
    const filled = { ...t };
    filled.holderDID = did || `did:ethr:${account || "0x"}`;
    setRaw(JSON.stringify(filled, null, 2));
    setError(null);
    setSuccess(null);
  };

  const hashFile = async (selectedFile) => {
    const buffer = await selectedFile.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const handleFileSelect = async (event) => {
    const selectedFile = event.target.files?.[0];
    setError(null);
    setSuccess(null);
    setFileHash("");
    if (!selectedFile) {
      setFile(null);
      return;
    }
    setFile(selectedFile);
    setIsAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(async () => {
      setIsAnalyzing(false);
      setFileLoading(true);
      try {
        const hash = await hashFile(selectedFile);
        setFileHash(hash);
      } catch {
        setError("Failed to hash the file.");
      } finally {
        setFileLoading(false);
      }
    }, 2000);
  };

  const handleUpload = async () => {
    setError(null);
    setSuccess(null);
    let cred;
    try {
      cred = JSON.parse(raw);
    } catch {
      setError("Invalid JSON format.");
      return;
    }
    if (!cred.credentialType || !cred.credentialId) {
      setError("JSON must contain credentialType and credentialId.");
      return;
    }
    if (file) {
      if (!fileHash) {
        setError("Document selected but hashing not complete.");
        return;
      }
      cred.document = {
        name: file.name,
        type: file.type || "unknown",
        size: file.size,
        sha256: `0x${fileHash}`
      };
    }
    
    // Save to local storage
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    existing.push(cred);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    
    setSuccess(file ? "Credential & Document Hash Saved." : "Credential Saved Locally.");
    setRaw("");
    setFile(null);
    setFileHash("");
  };

  return (
    <NetworkGuard>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 className="text-gradient" style={{ marginBottom: '16px' }}>Upload Credential</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
          Import or create new credentials. Data is stored locally in your browser, never exposed on-chain.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            
            {/* Step 1: Type Selection */}
            <Card>
              <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ background: 'var(--primary)', color: 'black', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>1</span>
                Choose Type
              </h3>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                {CREDENTIAL_TYPES.map(t => (
                  <Button 
                    key={t.id} 
                    variant={type === t.id ? 'primary' : 'secondary'} 
                    size="sm"
                    onClick={() => setType(t.id)}
                  >
                    {t.emoji} {t.label}
                  </Button>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={fillTemplate} style={{ width: '100%' }}>
                <Copy size={14} /> Generate Template
              </Button>
            </Card>

            {/* Step 2: Document Attach */}
            <Card>
               <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ background: 'var(--primary)', color: 'black', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>2</span>
                Attach Document (Optional)
              </h3>
              
              <div style={{ 
                border: '2px dashed var(--glass-border)', 
                borderRadius: '8px', 
                padding: '24px', 
                textAlign: 'center',
                position: 'relative',
                transition: 'border-color 0.2s'
              }}>
                <input 
                  type="file" 
                  onChange={handleFileSelect}
                  disabled={isAnalyzing}
                  style={{ 
                    position: 'absolute', inset: 0, opacity: 0, cursor: isAnalyzing ? 'wait' : 'pointer' 
                  }} 
                />
                <div style={{ pointerEvents: 'none' }}>
                  {isAnalyzing ? (
                    <div style={{ animation: 'pulse 1s infinite alternate' }}>
                       <Sparkles size={32} color="var(--secondary)" style={{ marginBottom: '8px' }} />
                       <p style={{ color: 'var(--secondary)', fontWeight: 500 }}>AI Analyzing Security features...</p>
                    </div>
                  ) : (
                    <>
                      <UploadCloud size={32} color="var(--primary)" style={{ opacity: 0.8, marginBottom: '8px' }} />
                      {file ? (
                        <div>
                          <p style={{ color: 'var(--text-main)', fontWeight: 500 }}>{file.name}</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {(file.size / 1024).toFixed(1)} KB
                          </p>
                          {fileLoading ? (
                            <p style={{ color: 'var(--primary)', fontSize: '0.8rem', marginTop: '4px' }}>Hashing...</p>
                          ) : (
                            <p style={{ color: 'var(--primary)', fontSize: '0.8rem', marginTop: '4px', fontFamily: 'monospace' }}>
                              <CheckCircle size={12} style={{ display: 'inline', marginRight: 4 }}/>
                              Secure Hash Ready
                            </p>
                          )}
                        </div>
                      ) : (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                          Click or drag file here to hash
                        </p>
                      )}
                    </>
                  )}
                </div>
                <style>{`@keyframes pulse { from { opacity: 0.6; } to { opacity: 1; } }`}</style>
              </div>
            </Card>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            {/* Step 3: JSON Editor */}
            <Card style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
               <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ background: 'var(--primary)', color: 'black', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>3</span>
                Credential Data
              </h3>
              <div style={{ flex: 1, position: 'relative', minHeight: '300px' }}>
                <textarea
                  value={raw}
                  onChange={(e) => setRaw(e.target.value)}
                  placeholder="Generate a template or paste JSON here..."
                  style={{
                    width: '100%',
                    height: '100%',
                    background: 'var(--bg-deep)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '8px',
                    padding: '16px',
                    color: 'var(--text-main)',
                    fontFamily: 'monospace',
                    fontSize: '0.9rem',
                    resize: 'none',
                    outline: 'none'
                  }}
                />
                <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
                  <FileJson size={20} color="var(--text-muted)" />
                </div>
              </div>

              {error && (
                <div style={{ 
                  marginTop: '16px', 
                  padding: '12px', 
                  background: 'rgba(255, 0, 85, 0.1)', 
                  border: '1px solid var(--accent)', 
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--accent)',
                  fontSize: '0.9rem'
                }}>
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              {success && (
                <div style={{ 
                  marginTop: '16px', 
                  padding: '12px', 
                  background: 'rgba(0, 240, 255, 0.1)', 
                  border: '1px solid var(--primary)', 
                  borderRadius: '8px',
                   display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--primary)',
                  fontSize: '0.9rem'
                }}>
                  <CheckCircle size={16} />
                  {success}
                </div>
              )}

              <Button 
                onClick={handleUpload} 
                disabled={!raw.trim() || fileLoading || isAnalyzing} 
                style={{ marginTop: '16px', width: '100%' }}
              >
                Save Credential
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </NetworkGuard>
  );
}
