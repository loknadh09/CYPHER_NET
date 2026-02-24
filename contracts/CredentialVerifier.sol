// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./IssuerRegistry.sol";

/**
 * @title CredentialVerifier
 * @notice Verifies proof payloads: checks issuer authenticity and credential revocation.
 * @dev Proof bytes = ABI-encoded (credentialId, issuerAddress, claimType).
 * Proofs are JSON-based abstractions that simulate zero-knowledge behavior.
 * Contract enforces trust layer (issuer validation + revocation checks).
 * Architecture is ZKP-compatible for future production upgrade.
 */
contract CredentialVerifier {
    IssuerRegistry public immutable issuerRegistry;

    enum ClaimType {
        EducationDegree,
        HealthInsurance,
        HealthVaccination,
        HealthAccess,
        FinanceKYC,
        FinanceCreditScore,
        FinanceIncomeBracket
    }

    event VerificationResult(
        address indexed verifier,
        bytes32 indexed credentialId,
        address indexed issuer,
        ClaimType claimType,
        bool valid
    );

    error InvalidProofLength();
    error InvalidIssuer();
    error CredentialRevoked();
    error InvalidClaimType();

    constructor(address _issuerRegistry) {
        issuerRegistry = IssuerRegistry(_issuerRegistry);
    }

    /**
     * @notice Verify a proof payload. Checks issuer is trusted and credential not revoked.
     * @param proofBytes ABI-encoded (bytes32 credentialId, address issuerAddress, uint8 claimType)
     */
    function verifyProof(bytes calldata proofBytes) external returns (bool) {
        if (proofBytes.length < 32 + 32 + 32) revert InvalidProofLength();

        (bytes32 credentialId, address issuerAddress, uint8 claimTypeUint) = abi.decode(
            proofBytes,
            (bytes32, address, uint8)
        );

        if (uint8(ClaimType.FinanceIncomeBracket) < claimTypeUint) revert InvalidClaimType();
        ClaimType claimType = ClaimType(claimTypeUint);

        if (!issuerRegistry.isTrustedIssuer(issuerAddress)) revert InvalidIssuer();
        if (issuerRegistry.isRevoked(credentialId)) revert CredentialRevoked();

        emit VerificationResult(
            msg.sender,
            credentialId,
            issuerAddress,
            claimType,
            true
        );
        return true;
    }

    /**
     * @notice Verify and return result without reverting (for view-friendly flows).
     * Call verifyProof for on-chain verification + event.
     */
    function verifyProofView(bytes calldata proofBytes) external view returns (bool valid) {
        if (proofBytes.length < 32 + 32 + 32) return false;
        (bytes32 credentialId, address issuerAddress, uint8 claimTypeUint) = abi.decode(
            proofBytes,
            (bytes32, address, uint8)
        );
        if (uint8(ClaimType.FinanceIncomeBracket) < claimTypeUint) return false;
        if (!issuerRegistry.isTrustedIssuer(issuerAddress)) return false;
        if (issuerRegistry.isRevoked(credentialId)) return false;
        return true;
    }
}
