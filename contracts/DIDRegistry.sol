// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title DIDRegistry
 * @notice Registers Decentralized Identifiers (DIDs) and maps them to wallet addresses.
 * @dev DID format: did:ethr:0xUserWalletAddress
 * Prevents duplicate registration per address and per DID.
 */
contract DIDRegistry {
    mapping(address => string) private _addressToDID;
    mapping(bytes32 => address) private _didHashToAddress;

    event DIDRegistered(address indexed owner, string did);

    error AlreadyRegistered();
    error DIDAlreadyTaken();
    error InvalidDID();

    modifier validDID(string calldata did) {
        if (bytes(did).length == 0) revert InvalidDID();
        if (!_startsWith(did, "did:ethr:0x")) revert InvalidDID();
        _;
    }

    function registerDID(string calldata did) external validDID(did) {
        if (bytes(_addressToDID[msg.sender]).length != 0) revert AlreadyRegistered();

        bytes32 didHash = keccak256(abi.encodePacked(did));
        if (_didHashToAddress[didHash] != address(0)) revert DIDAlreadyTaken();

        _addressToDID[msg.sender] = did;
        _didHashToAddress[didHash] = msg.sender;

        emit DIDRegistered(msg.sender, did);
    }

    function getDID(address user) external view returns (string memory) {
        return _addressToDID[user];
    }

    function getAddressByDID(string calldata did) external view returns (address) {
        return _didHashToAddress[keccak256(abi.encodePacked(did))];
    }

    function isRegistered(address user) external view returns (bool) {
        return bytes(_addressToDID[user]).length != 0;
    }

    function _startsWith(string calldata str, string memory prefix) private pure returns (bool) {
        bytes calldata strBytes = bytes(str);
        bytes memory prefixBytes = bytes(prefix);
        if (strBytes.length < prefixBytes.length) return false;
        for (uint256 i = 0; i < prefixBytes.length; i++) {
            if (strBytes[i] != prefixBytes[i]) return false;
        }
        return true;
    }
}
