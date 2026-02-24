/**
 * CypherNet contract addresses and ABIs.
 * Update addresses after deploying via Remix to Ganache.
 */
export const GANACHE_CHAIN_ID = "0x539"; // 1337 decimal; use 0x1691 for 5777 if needed
export const GANACHE_RPC = "http://127.0.0.1:7545";

export const DID_REGISTRY_ADDRESS = import.meta.env.VITE_APP_DID_REGISTRY || "0x0000000000000000000000000000000000000000";
export const ISSUER_REGISTRY_ADDRESS = import.meta.env.VITE_APP_ISSUER_REGISTRY || "0x0000000000000000000000000000000000000000";
export const CREDENTIAL_VERIFIER_ADDRESS = import.meta.env.VITE_APP_CREDENTIAL_VERIFIER || "0x0000000000000000000000000000000000000000";

export const didABI = [
  "function registerDID(string calldata did) external",
  "function getDID(address user) external view returns (string memory)",
  "function getAddressByDID(string calldata did) external view returns (address)",
  "function isRegistered(address user) external view returns (bool)",
  "event DIDRegistered(address indexed owner, string did)"
];

export const issuerRegistryABI = [
  "function addIssuer(address issuerAddress, string calldata name, uint8 issuerType) external",
  "function removeIssuer(address issuerAddress) external",
  "function revokeCredential(bytes32 credentialId) external",
  "function isTrustedIssuer(address issuerAddress) view returns (bool)",
  "function isRevoked(bytes32 credentialId) view returns (bool)",
  "function getIssuer(address) view returns (address, string memory, uint8, bool)",
  "function getIssuerCount() view returns (uint256)",
  "function getIssuerAt(uint256) view returns (address)",
  "enum IssuerType { Education, Healthcare, Finance }"
];

export const credentialVerifierABI = [
  "function verifyProof(bytes calldata proofBytes) external returns (bool)",
  "function verifyProofView(bytes calldata proofBytes) external view returns (bool)",
  "function issuerRegistry() view returns (address)",
  "event VerificationResult(address indexed verifier, bytes32 indexed credentialId, address indexed issuer, uint8 claimType, bool valid)"
];

/** ClaimType enum matches CredentialVerifier.sol */
export const ClaimType = {
  EducationDegree: 0,
  HealthInsurance: 1,
  HealthVaccination: 2,
  HealthAccess: 3,
  FinanceKYC: 4,
  FinanceCreditScore: 5,
  FinanceIncomeBracket: 6
};

export const CLAIM_TYPE_LABELS = {
  [ClaimType.EducationDegree]: "Valid university degree",
  [ClaimType.HealthInsurance]: "Valid health insurance",
  [ClaimType.HealthVaccination]: "Vaccination status",
  [ClaimType.HealthAccess]: "Health access permission",
  [ClaimType.FinanceKYC]: "KYC verified",
  [ClaimType.FinanceCreditScore]: "Credit score range",
  [ClaimType.FinanceIncomeBracket]: "Income bracket"
};
