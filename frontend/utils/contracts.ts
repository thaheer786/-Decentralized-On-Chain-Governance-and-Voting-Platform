// Contract ABIs
export const GOVERNANCE_TOKEN_ABI = [
  "function balanceOf(address account) public view returns (uint256)",
  "function totalSupply() public view returns (uint256)",
  "function transfer(address to, uint256 amount) public returns (bool)",
  "function allowance(address owner, address spender) public view returns (uint256)",
  "function approve(address spender, uint256 amount) public returns (bool)",
  "function delegate(address delegatee) public virtual returns (bool)",
  "function delegated(address account) public view returns (address)",
  "function delegates(address account) public view returns (address delegatee)",
  "function getVotes(address account) public view returns (uint256)",
  "function getPastVotes(address account, uint256 blockNumber) public view returns (uint256)",
  "function getPastTotalSupply(uint256 blockNumber) public view returns (uint256)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
  "event DelegateChanged(address indexed delegator, address indexed fromDelegate, address indexed toDelegate)",
  "event DelegateVotesChanged(address indexed delegate, uint256 previousBalance, uint256 newBalance)",
];

export const GOVERNOR_ABI = [
  "function proposalCount() public view returns (uint256)",
  "function propose(address[] memory targets, uint256[] memory values, bytes[] memory calldatas, string memory description) public returns (uint256)",
  "function proposeWithVotingType(address[] memory targets, uint256[] memory values, bytes[] memory calldatas, string memory description, uint8 votingType) public returns (uint256)",
  "function castVote(uint256 proposalId, uint8 support) public virtual returns (uint256)",
  "function castVoteWithReason(uint256 proposalId, uint8 support, string calldata reason) public virtual returns (uint256)",
  "function castVoteWithReasonAndParams(uint256 proposalId, uint8 support, string calldata reason, bytes calldata params) public virtual returns (uint256)",
  "function castQuadraticVote(uint256 proposalId, uint8 support, uint256 votes, string calldata reason) public returns (uint256)",
  "function state(uint256 proposalId) public view returns (uint8)",
  "function proposalSnapshot(uint256 proposalId) public view returns (uint256)",
  "function proposalDeadline(uint256 proposalId) public view returns (uint256)",
  "function proposalVotes(uint256 proposalId) public view returns (uint256 againstVotes, uint256 forVotes, uint256 abstainVotes)",
  "function getProposalVotingType(uint256 proposalId) public view returns (uint8)",
  "function getQuadraticVotesUsed(uint256 proposalId, address account) public view returns (uint256)",
  "function votingDelay() public view returns (uint256)",
  "function votingPeriod() public view returns (uint256)",
  "function quorumNumerator() public view returns (uint256)",
  "function proposalThreshold() public view returns (uint256)",
  "function token() public view returns (address)",
  "function getVotes(address account, uint256 blockNumber) public view returns (uint256)",
  "event ProposalCreated(uint256 indexed proposalId, address indexed proposer, address[] targets, uint256[] values, string[] signatures, bytes[] calldatas, uint256 startBlock, uint256 endBlock, string description)",
  "event VoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 votes, string reason)",
  "event VotingTypeSet(uint256 indexed proposalId, uint8 votingType)",
  "event QuadraticVoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 votes, string reason)",
];

export enum ProposalState {
  Pending = 0,
  Active = 1,
  Canceled = 2,
  Defeated = 3,
  Succeeded = 4,
  Queued = 5,
  Expired = 6,
  Executed = 7,
}

export enum VotingType {
  Standard = 0,
  Quadratic = 1,
}

export const proposalStateNames: Record<ProposalState, string> = {
  [ProposalState.Pending]: "Pending",
  [ProposalState.Active]: "Active",
  [ProposalState.Canceled]: "Canceled",
  [ProposalState.Defeated]: "Defeated",
  [ProposalState.Succeeded]: "Succeeded",
  [ProposalState.Queued]: "Queued",
  [ProposalState.Expired]: "Expired",
  [ProposalState.Executed]: "Executed",
};

export const votingTypeNames: Record<VotingType, string> = {
  [VotingType.Standard]: "Standard (1 token = 1 vote)",
  [VotingType.Quadratic]: "Quadratic (cost = votes²)",
};

export interface Proposal {
  id: string;
  title: string;
  description: string;
  status: string;
  statusEnum: ProposalState;
  forVotes: string;
  againstVotes: string;
  abstainVotes: string;
  deadline: number;
  startBlock: number;
  endBlock: number;
  votingType: VotingType;
  proposer: string;
}

export interface VoteCount {
  against: string;
  for: string;
  abstain: string;
}
