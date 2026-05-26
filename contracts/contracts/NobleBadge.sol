// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract NobleBadge {
    struct Badge { address issuer; address recipient; string name; string description; uint256 issuedAt; }
    Badge[] public badges;
    mapping(address => uint256[]) private issued;
    mapping(address => uint256[]) private received;
    event BadgeIssued(uint256 indexed id, address indexed issuer, address indexed recipient, string name);
    function issue(address recipient, string calldata name, string calldata description) external returns (uint256 id) {
        id = badges.length;
        badges.push(Badge(msg.sender, recipient, name, description, block.timestamp));
        issued[msg.sender].push(id);
        received[recipient].push(id);
        emit BadgeIssued(id, msg.sender, recipient, name);
    }
    function getBadge(uint256 id) external view returns (address issuer, address recipient, string memory name, string memory description, uint256 issuedAt) {
        Badge storage b = badges[id];
        return (b.issuer, b.recipient, b.name, b.description, b.issuedAt);
    }
    function getIssued() external view returns (uint256[] memory) { return issued[msg.sender]; }
    function getReceived() external view returns (uint256[] memory) { return received[msg.sender]; }
    function totalBadges() external view returns (uint256) { return badges.length; }
}
