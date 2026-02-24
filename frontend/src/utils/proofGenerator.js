import { ethers } from "ethers";
import { ClaimType } from "./contracts";

/**
 * Generate a JSON-based proof that simulates zero-knowledge behavior.
 * The proof contains only claim validity (YES/NO) without revealing personal data.
 */
export function generateProof(credential, issuerAddress, claimType, secret = null) {
  if (!credential || !credential.credentialId) {
    throw new Error("Invalid credential: missing credentialId");
  }

  if (!issuerAddress || !ethers.isAddress(issuerAddress)) {
    throw new Error("Invalid issuer address");
  }

  // Generate proof hash from credential data + secret (simulates ZKP)
  const proofSecret = secret || crypto.randomUUID();
  const credentialData = JSON.stringify({
    id: credential.credentialId,
    type: credential.credentialType,
    issuer: credential.issuer?.did || credential.issuer?.name,
    claims: Object.keys(credential.claims || {}).length > 0 ? "present" : "missing"
  });
  
  const proofHash = ethers.keccak256(
    ethers.toUtf8Bytes(credentialData + proofSecret)
  );

  // Credential ID hash (on-chain identifier)
  const credentialIdHash = ethers.keccak256(
    ethers.toUtf8Bytes(credential.credentialId)
  );

  const proof = {
    version: "1.0",
    proofType: "JSON-ZKP-Abstraction",
    credentialId: credential.credentialId,
    credentialIdHash: credentialIdHash,
    issuerAddress: issuerAddress,
    claimType: claimType,
    claimLabel: getClaimLabel(claimType),
    proofHash: proofHash,
    timestamp: new Date().toISOString(),
    // Selective disclosure: only expose claim validity, not raw data
    claimValid: true,
    // No personal data exposed
    dataRevealed: false
  };

  return proof;
}

/**
 * Get human-readable claim label
 */
function getClaimLabel(claimType) {
  const labels = {
    [ClaimType.EducationDegree]: "Has valid university degree",
    [ClaimType.HealthInsurance]: "Has valid health insurance",
    [ClaimType.HealthVaccination]: "Vaccination status verified",
    [ClaimType.HealthAccess]: "Health access permission granted",
    [ClaimType.FinanceKYC]: "KYC verified",
    [ClaimType.FinanceCreditScore]: "Credit score range verified",
    [ClaimType.FinanceIncomeBracket]: "Income bracket verified"
  };
  return labels[claimType] || "Unknown claim";
}

/**
 * Encode JSON proof to bytes for smart contract verification.
 */
export function encodeProofToBytes(proofJson) {
  if (!proofJson.credentialIdHash || !proofJson.issuerAddress || proofJson.claimType === undefined) {
    throw new Error("Invalid proof JSON: missing required fields");
  }

  // Convert credentialIdHash from hex string to bytes32
  const credentialIdBytes = ethers.getBytes(proofJson.credentialIdHash);
  if (credentialIdBytes.length !== 32) {
    throw new Error("Invalid credentialIdHash: must be 32 bytes");
  }

  return ethers.AbiCoder.defaultAbiCoder().encode(
    ["bytes32", "address", "uint8"],
    [proofJson.credentialIdHash, proofJson.issuerAddress, proofJson.claimType]
  );
}

/**
 * Decode proof bytes back to readable format.
 */
export function decodeProofBytes(proofBytes) {
  try {
    const [credentialIdHash, issuerAddress, claimType] = ethers.AbiCoder.defaultAbiCoder().decode(
      ["bytes32", "address", "uint8"],
      proofBytes
    );
    return {
      credentialIdHash: credentialIdHash,
      issuerAddress: issuerAddress,
      claimType: claimType
    };
  } catch {
    return null;
  }
}

/**
 * Validate a JSON proof structure.
 */
export function validateProofJson(proofJson) {
  if (!proofJson || typeof proofJson !== "object") {
    return { valid: false, error: "Proof must be an object" };
  }

  const required = ["credentialId", "credentialIdHash", "issuerAddress", "claimType", "proofHash"];
  for (const field of required) {
    if (proofJson[field] === undefined || proofJson[field] === null || proofJson[field] === "") {
      return { valid: false, error: `Missing required field: ${field}` };
    }
  }

  if (!ethers.isAddress(proofJson.issuerAddress)) {
    return { valid: false, error: "Invalid issuer address format" };
  }

  if (typeof proofJson.claimType !== "number" || proofJson.claimType < 0 || proofJson.claimType > 6) {
    return { valid: false, error: "Invalid claim type" };
  }

  return { valid: true };
}
