# CypherNet

**Decentralized Digital Identity with Privacy** — Self-Sovereign Identity (SSI), Decentralized Identifiers (DIDs), JSON-based Proof Abstraction (ZKP-compatible), and Selective Disclosure.

**→ [Run from scratch](RUN_FROM_SCRATCH.md)** — Step-by-step guide to run the entire project (Ganache, MetaMask, Remix, frontend).

---

## Problem Statement

Centralized digital identity systems are prone to data breaches, misuse, and lack user consent and control.

CypherNet provides a **self-sovereign identity** system where:

- **Users** control their identity and data  
- **Verifiers** can verify authenticity **without seeing personal data**  
- **JSON-based proof abstraction** simulates zero-knowledge behavior (ZKP-compatible architecture)  
- **Real-world use cases** exist for **Education**, **Healthcare**, and **Finance**

---

## Solution Overview

1. **DID Registry** — Register and resolve DIDs (`did:ethr:0x...`) on-chain.  
2. **Issuer Registry** — Trusted issuers (Universities, Hospitals, Banks) issue and revoke credentials.  
3. **Verifiable Credentials** — Off-chain, JSON-based, signed by issuers. **Never stored on-chain.**  
   - Optional: attach a **document hash** (PDF/image) to bind real-world evidence without storing the file.  
4. **JSON Proof Abstraction** — Prove statements (“has valid degree”, “KYC verified”, etc.) without revealing data. Proofs are JSON objects that expose only claim validity (YES/NO).  
5. **Selective Disclosure** — Prove income bracket, credit score range, eligibility without revealing exact values.  
6. **Credential Verifier** — Smart contract verifies proof payloads (issuer trusted, credential not revoked), emits result.

---

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────────┐
│  Holder (User)  │────▶│  MetaMask        │────▶│  Ganache (Ethereum) │
│  - Owns DID     │     │  - Sign tx       │     │  - DIDRegistry      │
│  - Holds creds  │     │  - Connect       │     │  - IssuerRegistry   │
│  - Generates    │     └──────────────────┘     │  - CredentialVerifier│
│    JSON Proof   │                              └─────────────────────┘
└─────────────────┘                                      ▲
        │                                                  │
        │ Off-chain credentials                            │ Verify proof
        │ (JSON, localStorage)                             │
        ▼                                                  │
┌─────────────────┐     ┌──────────────────┐     ┌────────┴────────────┐
│  Issuer         │     │  JSON Proof      │     │  Verifier           │
│  (Uni/Hosp/Bank)│     │  Generator       │     │  - Upload proof     │
│  - Issues creds │     │  - Claim validity│     │  - Verify on-chain  │
│  - Revokes      │     │  - No data reveal│     │  - View result      │
└─────────────────┘     └──────────────────┘     └─────────────────────┘
```

---

## Tech Stack (Strict)

| Layer           | Choice                          |
|----------------|----------------------------------|
| Blockchain     | Ethereum (Ganache local)         |
| Smart contracts| Solidity (Remix compatible)      |
| Wallet         | MetaMask                        |
| Identity       | W3C DID principles               |
| Proof System   | JSON-based abstraction (ZKP-compatible) |
| Frontend       | React + ethers.js                |
| Theme          | **Dark only** (enterprise-grade) |

**Constraints:** No Hardhat, no centralized backend, no personal data on-chain. Must compile in Remix and work with Ganache + MetaMask.

---

## Project Structure

```
cyphernet/
├── contracts/
│   ├── DIDRegistry.sol       # Register DIDs, map DID ↔ address, prevent duplicates
│   ├── IssuerRegistry.sol    # Trusted issuers, revocation
│   └── CredentialVerifier.sol# Verify proof bytes, issuer + revocation checks
├── credentials/
│   ├── education.json
│   ├── health.json
│   └── finance.json
├── proofs/          # Generated JSON proofs (stored locally)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── utils/
│   └── public/
├── README.md
└── .gitignore
```

---

## Ganache + Remix + MetaMask Setup

### 1. Ganache

- Install [Ganache](https://trufflesuite.com/ganache/) (GUI) or `ganache-cli`.
- **GUI:** Default RPC `http://127.0.0.1:7545`, chain ID `1337`.
- **CLI:** Default `http://127.0.0.1:8545`. Adjust frontend config if you use CLI.

### 2. MetaMask

- Add network: **Ganache Local**
  - RPC: `http://127.0.0.1:7545` (or `8545`)
  - Chain ID: `1337` (or `5777` for some setups)
- Import an account from Ganache (use private key).

### 3. Remix

- Open [Remix](https://remix.ethereum.org).
- Connect **Injected Provider (MetaMask)** → Ganache.
- Create files under `contracts/` and paste:
  - `DIDRegistry.sol`
  - `IssuerRegistry.sol`
  - `CredentialVerifier.sol`
- Compile (Solidity 0.8.19).
- Deploy **in order:**
  1. `DIDRegistry`  
  2. `IssuerRegistry`  
  3. `CredentialVerifier` — constructor: pass **IssuerRegistry** address.

### 4. Configure Issuers

- Call `IssuerRegistry.addIssuer(issuerAddress, "Name", issuerType)`.
  - `issuerType`: `0` = Education, `1` = Healthcare, `2` = Finance.
- Use the **owner** account (deployer) for these calls.

### 5. Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env with deployed contract addresses:
# REACT_APP_DID_REGISTRY=0x...
# REACT_APP_ISSUER_REGISTRY=0x...
# REACT_APP_CREDENTIAL_VERIFIER=0x...

npm install
npm run dev
```

- Connect MetaMask → Ganache.
- Use **Dashboard** to register DID, **Upload** for credentials (optionally attach document hash), **Generate Proof** to create proof payloads, **Verify** to verify.

---

## Demo Steps

### Education

1. **University (issuer):** Add as trusted issuer via `IssuerRegistry.addIssuer(..., Education)`.  
2. **Student:** Register DID, upload education credential (Upload page), then Generate Proof (claim: “Valid university degree”, issuer = university address).  
3. **Employer (verifier):** Paste proof bytes in Verify page → Verify (view) or Verify on-chain. Result: **Verified** without seeing degree, grades, or identity.

### Healthcare

1. **Hospital** added as Healthcare issuer.  
2. **User** uploads health credential, generates proof (e.g. insurance eligibility).  
3. **Insurer** verifies eligibility without viewing full records.

### Finance

1. **Bank** added as Finance issuer.  
2. **User** uploads KYC credential, generates proof (KYC verified / credit range / income bracket).  
3. **DeFi / Partner** verifies compliance without accessing sensitive data.

---

## Test Cases (Manual)

| Scenario                | Expected |
|-------------------------|----------|
| Duplicate DID registration | **FAIL** (revert) |
| Invalid issuer (not in IssuerRegistry) | **FAIL** (revert) |
| Revoked credential       | **FAIL** (revert) |
| Valid proof (trusted issuer, not revoked) | **PASS** |
| Network mismatch (e.g. mainnet) | **Handled** — UI warns “Wrong network”, “Switch to Ganache” |

---

## Security & Privacy

- **No personal data on-chain.** Only DID → address mapping, issuer list, and revocation flags.  
- **Credentials** are off-chain (JSON, optionally signed). Stored locally in the demo.  
- **Proof payloads** are `(credentialIdHash, issuerAddress, claimType)`. Verifier checks issuer + revocation only.  
- **JSON proof abstraction** simulates zero-knowledge behavior: proofs expose only claim validity (YES/NO) without revealing personal data. Architecture is **ZKP-compatible** for future production upgrade to true zero-knowledge proofs (Circom + SnarkJS).

---

## Future Scalability

- **Multiple issuers** per type, **credential versioning**.  
- **Upgrade to true ZKP** — Replace JSON abstraction with Circom circuits + SnarkJS for production-grade zero-knowledge proofs (age &gt; X, income thresholds, reputation).  
- **Layer-2** deployment (e.g. Polygon) for lower cost.  
- **“Login with CypherNet”** — use DIDs + proofs for Web2-style auth.  
- **IPFS / decentralized storage** for credential blobs, with only hashes on-chain.

---

## License

MIT.
