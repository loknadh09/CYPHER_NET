// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title IssuerRegistry
 * @notice Maintains trusted issuers (Universities, Hospitals, Banks) and credential revocation.
 * @dev Only trusted issuers can issue credentials. Verifiers check issuer + revocation before accepting proofs.
 */
contract IssuerRegistry {
    address public owner;

    enum IssuerType {
        Education,
        Healthcare,
        Finance
    }

    struct Issuer {
        address issuerAddress;
        string name;
        IssuerType issuerType;
        bool active;
    }

    mapping(address => Issuer) private _issuers;
    address[] private _issuerList;
    mapping(bytes32 => bool) private _revokedCredentials;

    event IssuerAdded(address indexed issuer, string name, IssuerType issuerType);
    event IssuerRemoved(address indexed issuer);
    event IssuerDeactivated(address indexed issuer);
    event CredentialRevoked(bytes32 indexed credentialId);

    error OnlyOwner();
    error IssuerAlreadyExists();
    error IssuerNotFound();
    error InvalidAddress();

    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function addIssuer(
        address issuerAddress,
        string calldata name,
        IssuerType issuerType
    ) external onlyOwner {
        if (issuerAddress == address(0)) revert InvalidAddress();
        if (_issuers[issuerAddress].issuerAddress != address(0)) revert IssuerAlreadyExists();

        _issuers[issuerAddress] = Issuer({
            issuerAddress: issuerAddress,
            name: name,
            issuerType: issuerType,
            active: true
        });
        _issuerList.push(issuerAddress);

        emit IssuerAdded(issuerAddress, name, issuerType);
    }

    function removeIssuer(address issuerAddress) external onlyOwner {
        if (_issuers[issuerAddress].issuerAddress == address(0)) revert IssuerNotFound();
        _issuers[issuerAddress].active = false;
        emit IssuerRemoved(issuerAddress);
    }

    function deactivateIssuer(address issuerAddress) external onlyOwner {
        if (_issuers[issuerAddress].issuerAddress == address(0)) revert IssuerNotFound();
        _issuers[issuerAddress].active = false;
        emit IssuerDeactivated(issuerAddress);
    }

    function revokeCredential(bytes32 credentialId) external {
        if (!isTrustedIssuer(msg.sender)) revert IssuerNotFound();
        _revokedCredentials[credentialId] = true;
        emit CredentialRevoked(credentialId);
    }

    function isTrustedIssuer(address issuerAddress) public view returns (bool) {
        Issuer memory i = _issuers[issuerAddress];
        return i.issuerAddress != address(0) && i.active;
    }

    function isRevoked(bytes32 credentialId) external view returns (bool) {
        return _revokedCredentials[credentialId];
    }

    function getIssuer(address issuerAddress) external view returns (
        address issuerAddr,
        string memory name,
        IssuerType issuerType,
        bool active
    ) {
        Issuer memory i = _issuers[issuerAddress];
        if (i.issuerAddress == address(0)) revert IssuerNotFound();
        return (i.issuerAddress, i.name, i.issuerType, i.active);
    }

    function getIssuerCount() external view returns (uint256) {
        return _issuerList.length;
    }

    function getIssuerAt(uint256 index) external view returns (address) {
        return _issuerList[index];
    }
}
