// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GovernanceToken
 * @dev An ERC-20 token with voting power capabilities for DAO governance.
 * Includes snapshot functionality and vote delegation.
 */
contract GovernanceToken is ERC20, ERC20Votes, ERC20Permit, Ownable {
    // Constructor initializes the token with a name and symbol
    constructor() 
        ERC20("Governance Token", "GOV") 
        ERC20Permit("Governance Token")
    {}

    /**
     * @dev Mint tokens to a specified address. Only callable by the owner.
     * @param to The address to mint tokens to
     * @param amount The amount of tokens to mint
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    /**
     * @dev Required override for the _update function to handle both ERC20 and ERC20Votes
     */
    function _update(
        address from,
        address to,
        uint256 value
    ) internal override(ERC20, ERC20Votes) {
        super._update(from, to, value);
    }

    /**
     * @dev Required override for the nonces function
     */
    function nonces(address owner)
        public
        view
        override(ERC20Permit, Nonces)
        returns (uint256)
    {
        return super.nonces(owner);
    }
}
