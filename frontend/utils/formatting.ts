import { ethers } from "ethers";
import {
  Proposal,
  ProposalState,
  VotingType,
  proposalStateNames,
  votingTypeNames,
} from "./contracts";

export { votingTypeNames };

export function formatAddress(address: string): string {
  if (!address) return "";
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

export function formatEther(value: string | bigint, decimals: number = 2): string {
  try {
    const formatted = ethers.formatEther(value);
    const num = parseFloat(formatted);
    return num.toFixed(decimals);
  } catch {
    return "0";
  }
}

export function parseProposal(
  id: string,
  proposer: string,
  description: string,
  state: number,
  forVotes: string,
  againstVotes: string,
  abstainVotes: string,
  startBlock: number,
  endBlock: number,
  votingType: number
): Proposal {
  // Parse description to extract title
  let title = "Untitled Proposal";
  if (description.startsWith("# ")) {
    const lines = description.split("\n");
    title = lines[0].substring(2).trim();
  }

  return {
    id,
    title,
    description,
    status: proposalStateNames[state as ProposalState] || "Unknown",
    statusEnum: state as ProposalState,
    forVotes: formatEther(forVotes),
    againstVotes: formatEther(againstVotes),
    abstainVotes: formatEther(abstainVotes),
    deadline: endBlock,
    startBlock,
    endBlock,
    votingType: votingType as VotingType,
    proposer,
  };
}

export function getProposalStatusColor(status: string): string {
  switch (status) {
    case "Active":
      return "text-green-400";
    case "Pending":
      return "text-yellow-400";
    case "Succeeded":
      return "text-blue-400";
    case "Defeated":
      return "text-red-400";
    case "Executed":
      return "text-purple-400";
    case "Canceled":
      return "text-gray-400";
    default:
      return "text-gray-300";
  }
}

export function getProposalStatusBg(status: string): string {
  switch (status) {
    case "Active":
      return "bg-green-900";
    case "Pending":
      return "bg-yellow-900";
    case "Succeeded":
      return "bg-blue-900";
    case "Defeated":
      return "bg-red-900";
    case "Executed":
      return "bg-purple-900";
    case "Canceled":
      return "bg-gray-700";
    default:
      return "bg-gray-800";
  }
}

export function calculateTimeRemaining(deadlineBlock: number, currentBlock: number): {
  remaining: number;
  days: number;
  hours: number;
  minutes: number;
} {
  // Estimate: ~12 seconds per block on Ethereum
  const blockDifference = Math.max(0, deadlineBlock - currentBlock);
  const secondsRemaining = blockDifference * 12;
  const remaining = Math.max(0, secondsRemaining);
  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  return { remaining, days, hours, minutes };
}

export function getProposalUrl(ipfsHash: string): string {
  return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
}

export function encodeProposalDescription(title: string, description: string): string {
  return `# ${title}\n\n${description}`;
}

export function decodeProposalDescription(description: string): {
  title: string;
  content: string;
} {
  const lines = description.split("\n");
  let title = "Untitled Proposal";
  let content = description;

  if (lines[0].startsWith("# ")) {
    title = lines[0].substring(2).trim();
    content = lines.slice(2).join("\n").trim();
  }

  return { title, content };
}
