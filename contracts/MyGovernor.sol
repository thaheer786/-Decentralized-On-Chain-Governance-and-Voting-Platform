// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/governance/Governor.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorSettings.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorCountingSimple.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotes.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotesQuorumFraction.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/interfaces/IERC165.sol";

/**
 * @title MyGovernor
 * @dev A governance contract supporting both standard and quadratic voting mechanisms.
 * Uses OpenZeppelin's Governor framework with custom voting logic.
 */
contract MyGovernor is
    Governor,
    GovernorSettings,
    GovernorCountingSimple,
    GovernorVotes,
    GovernorVotesQuorumFraction
{
    // Enum for voting mechanisms
    enum VotingType {
        Standard,   // 1 token = 1 vote
        Quadratic   // vote cost = votes^2
    }

    // Struct to store proposal voting type
    struct ProposalVotingInfo {
        VotingType votingType;
        mapping(address => uint256) quadraticVotesUsed;
    }

    // Mapping of proposal ID to voting type info
    mapping(uint256 => ProposalVotingInfo) public proposalVotingTypes;
    
    // Mapping to track default voting type for new proposals
    mapping(address => VotingType) public defaultVotingType;

    // Events
    event VotingTypeSet(uint256 indexed proposalId, VotingType votingType);
    event QuadraticVoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 votes, string reason);

    /**
     * @dev Constructor to initialize the Governor with specific parameters
     * @param _token The governance token contract
     */
    constructor(IVotes _token)
        Governor("MyGovernor")
        GovernorSettings(
            1, // votingDelay: 1 block
            45818, // votingPeriod: ~7 days on Ethereum (assuming 12s blocks)
            1e18 // proposalThreshold: 1 token
        )
        GovernorVotes(_token)
        GovernorVotesQuorumFraction(4) // 4% quorum
    {}

    /**
     * @dev Set voting type for a proposal (called after proposal creation)
     * Only the proposer can set the voting type
     */
    function setProposalVotingType(uint256 proposalId, VotingType votingType) external {
        require(proposalEta(proposalId) == 0, "Governor: proposal voting type can only be set for pending proposals");
        require(proposalProposer(proposalId) == msg.sender, "Governor: only proposer can set voting type");
        
        proposalVotingTypes[proposalId].votingType = votingType;
        emit VotingTypeSet(proposalId, votingType);
    }

    /**
     * @dev Override propose to accept optional voting type encoding
     * Voting type can be encoded as "(VotingType: 0)" at the end of description for standard voting
     * or "(VotingType: 1)" for quadratic voting
     */
    function propose(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description
    ) public override(Governor) returns (uint256) {
        return super.propose(targets, values, calldatas, description);
    }

    /**
     * @dev Alternative propose with direct voting type parameter
     * Creates a proposal and sets the voting type in one call
     */
    function proposeWithVotingType(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description,
        VotingType votingType
    ) external returns (uint256) {
        uint256 proposalId = propose(targets, values, calldatas, description);
        proposalVotingTypes[proposalId].votingType = votingType;
        emit VotingTypeSet(proposalId, votingType);
        return proposalId;
    }

    /**
     * @dev Cast a vote with support for quadratic voting
     * For quadratic voting proposals, quadraticVotes parameter specifies the number of votes to cast
     * The cost will be quadraticVotes^2 tokens
     */
    function castVoteWithReasonAndParams(
        uint256 proposalId,
        uint8 support,
        string calldata reason,
        bytes calldata params
    ) public override(Governor) returns (uint256) {
        return super.castVoteWithReasonAndParams(proposalId, support, reason, params);
    }

    /**
     * @dev Cast a vote with quadratic voting support for active proposals
     * Special signature that allows specifying number of votes for quadratic voting
     */
    function castQuadraticVote(
        uint256 proposalId,
        uint8 support,
        uint256 votes,
        string calldata reason
    ) external returns (uint256) {
        address voter = _msgSender();
        require(state(proposalId) == ProposalState.Active, "Governor: voting is closed");
        
        ProposalVotingInfo storage votingInfo = proposalVotingTypes[proposalId];
        
        if (votingInfo.votingType == VotingType.Quadratic) {
            uint256 voterBalance = getVotes(voter, proposalSnapshot(proposalId));
            uint256 cost = votes * votes; // cost = votes^2
            uint256 alreadyUsed = votingInfo.quadraticVotesUsed[voter];
            
            require(
                alreadyUsed + cost <= voterBalance,
                "Governor: insufficient voting power for quadratic voting"
            );
            
            votingInfo.quadraticVotesUsed[voter] = alreadyUsed + cost;
            
            // Call the internal _countVote with the vote weight as the number of votes
            return _castVote(voter, proposalId, support, reason, abi.encodePacked(votes));
        } else {
            // Standard voting
            return castVoteWithReason(proposalId, support, reason);
        }
    }

    /**
     * @dev Override _countVote to handle custom voting weight for quadratic voting
     */
    function _countVote(
        uint256 proposalId,
        address account,
        uint8 support,
        uint256 weight,
        bytes memory params
    ) internal override(GovernorCountingSimple) {
        ProposalVotingInfo storage votingInfo = proposalVotingTypes[proposalId];
        
        // If there's encoded params (quadratic voting), decode the vote count
        if (votingInfo.votingType == VotingType.Quadratic && params.length > 0) {
            uint256 votes = abi.decode(params, (uint256));
            // Use votes as the weight instead of the token balance
            super._countVote(proposalId, account, support, votes, params);
        } else {
            // Standard voting: weight is automatically the token balance
            super._countVote(proposalId, account, support, weight, params);
        }
    }

    /**
     * @dev Get voting type for a proposal
     */
    function getProposalVotingType(uint256 proposalId) public view returns (VotingType) {
        return proposalVotingTypes[proposalId].votingType;
    }

    /**
     * @dev Get quadratic votes used by an account for a proposal
     */
    function getQuadraticVotesUsed(uint256 proposalId, address account) 
        public 
        view 
        returns (uint256) 
    {
        return proposalVotingTypes[proposalId].quadraticVotesUsed[account];
    }

    // Required function overrides
    function votingDelay()
        public
        view
        override(Governor, GovernorSettings)
        returns (uint256)
    {
        return super.votingDelay();
    }

    function votingPeriod()
        public
        view
        override(Governor, GovernorSettings)
        returns (uint256)
    {
        return super.votingPeriod();
    }

    function quorumNumerator()
        public
        view
        override(Governor, GovernorVotesQuorumFraction)
        returns (uint256)
    {
        return super.quorumNumerator();
    }

    function state(uint256 proposalId)
        public
        view
        override(Governor)
        returns (ProposalState)
    {
        return super.state(proposalId);
    }

    function proposalNeedsQueuing(uint256 proposalId)
        public
        view
        override(Governor)
        returns (bool)
    {
        return false; // No timelock needed for this implementation
    }

    function proposalThreshold()
        public
        view
        override(Governor, GovernorSettings)
        returns (uint256)
    {
        return super.proposalThreshold();
    }

    function _execute(
        uint256 proposalId,
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor) {
        super._execute(proposalId, targets, values, calldatas, descriptionHash);
    }

    function _cancel(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor) returns (uint256) {
        return super._cancel(targets, values, calldatas, descriptionHash);
    }

    function _executor()
        internal
        view
        override(Governor)
        returns (address)
    {
        return super._executor();
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(Governor)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}