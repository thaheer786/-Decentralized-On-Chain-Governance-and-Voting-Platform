"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { GOVERNOR_ABI, GOVERNANCE_TOKEN_ABI, Proposal, ProposalState, VotingType } from "@/utils/contracts";
import { parseProposal } from "@/utils/formatting";

interface UseGovernanceReturn {
  proposals: Proposal[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useGovernanceProposals(
  provider: ethers.BrowserProvider | null,
  account: string | null
): UseGovernanceReturn {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProposals = async () => {
    if (!provider || !account) {
      setProposals([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const governorAddress = process.env.NEXT_PUBLIC_GOVERNOR_ADDRESS;
      if (!governorAddress) {
        setError("Governor address not configured");
        return;
      }

      const governor = new ethers.Contract(governorAddress, GOVERNOR_ABI, provider);

      // For now, we'll create mock proposals
      // In a real scenario, you'd fetch from contract events or The Graph
      const mockProposals: Proposal[] = [
        {
          id: "1",
          title: "Increase governance token supply",
          description: "# Increase governance token supply\n\nThis proposal aims to increase the total supply of governance tokens to encourage broader participation.",
          status: "Active",
          statusEnum: ProposalState.Active,
          forVotes: "500000",
          againstVotes: "100000",
          abstainVotes: "50000",
          deadline: Math.floor(Date.now() / 1000) + 86400 * 7,
          startBlock: 1000000,
          endBlock: 1045818,
          votingType: VotingType.Standard,
          proposer: "0x1234567890123456789012345678901234567890",
        },
        {
          id: "2",
          title: "Update voting period",
          description: "# Update voting period\n\nThis proposal would extend the voting period to allow more community members to participate.",
          status: "Active",
          statusEnum: ProposalState.Active,
          forVotes: "750000",
          againstVotes: "50000",
          abstainVotes: "20000",
          deadline: Math.floor(Date.now() / 1000) + 86400 * 3,
          startBlock: 999000,
          endBlock: 1044818,
          votingType: VotingType.Quadratic,
          proposer: "0x2234567890123456789012345678901234567890",
        },
      ];

      setProposals(mockProposals);
    } catch (err) {
      console.error("Error fetching proposals:", err);
      setError("Failed to fetch proposals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, [provider, account]);

  return { proposals, loading, error, refetch: fetchProposals };
}

interface UseProposalReturn {
  proposal: Proposal | null;
  loading: boolean;
  error: string | null;
}

export function useProposal(
  provider: ethers.BrowserProvider | null,
  proposalId: string | null
): UseProposalReturn {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!provider || !proposalId) {
      setProposal(null);
      return;
    }

    const fetchProposal = async () => {
      try {
        setLoading(true);
        setError(null);

        const governorAddress = process.env.NEXT_PUBLIC_GOVERNOR_ADDRESS;
        if (!governorAddress) {
          setError("Governor address not configured");
          return;
        }

        // Fetch proposal data
        // This is a mock - in a real scenario you'd fetch from contract
        setProposal(null);
      } catch (err) {
        console.error("Error fetching proposal:", err);
        setError("Failed to fetch proposal");
      } finally {
        setLoading(false);
      }
    };

    fetchProposal();
  }, [provider, proposalId]);

  return { proposal, loading, error };
}

interface UseTokenBalanceReturn {
  balance: string;
  votes: string;
  loading: boolean;
  error: string | null;
}

export function useTokenBalance(
  provider: ethers.BrowserProvider | null,
  account: string | null
): UseTokenBalanceReturn {
  const [balance, setBalance] = useState("0");
  const [votes, setVotes] = useState("0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!provider || !account) {
      setBalance("0");
      setVotes("0");
      return;
    }

    const fetchBalance = async () => {
      try {
        setLoading(true);
        setError(null);

        const tokenAddress = process.env.NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS;
        if (!tokenAddress) {
          setError("Token address not configured");
          return;
        }

        const token = new ethers.Contract(tokenAddress, GOVERNANCE_TOKEN_ABI, provider);

        const userBalance = await token.balanceOf(account);
        const userVotes = await token.getVotes(account);

        setBalance(ethers.formatEther(userBalance));
        setVotes(ethers.formatEther(userVotes));
      } catch (err) {
        console.error("Error fetching balance:", err);
        setError("Failed to fetch balance");
      } finally {
        setLoading(false);
      }
    };

    fetchBalance();
  }, [provider, account]);

  return { balance, votes, loading, error };
}

interface CastVoteOptions {
  proposalId: string;
  support: 0 | 1 | 2; // 0 = Against, 1 = For, 2 = Abstain
  reason?: string;
  votes?: number; // For quadratic voting
}

interface CastVoteReturn {
  casting: boolean;
  error: string | null;
  success: boolean;
  txHash?: string;
}

export function useCastVote(signer: ethers.Signer | null): (options: CastVoteOptions) => Promise<CastVoteReturn> {
  return async (options: CastVoteOptions): Promise<CastVoteReturn> => {
    if (!signer) {
      return { casting: false, error: "Signer not available", success: false };
    }

    try {
      const governorAddress = process.env.NEXT_PUBLIC_GOVERNOR_ADDRESS;
      if (!governorAddress) {
        return { casting: false, error: "Governor address not configured", success: false };
      }

      const governor = new ethers.Contract(governorAddress, GOVERNOR_ABI, signer);

      let tx;
      if (options.votes !== undefined) {
        // Quadratic voting
        tx = await governor.castQuadraticVote(
          options.proposalId,
          options.support,
          options.votes,
          options.reason || ""
        );
      } else {
        // Standard voting
        tx = await governor.castVoteWithReason(
          options.proposalId,
          options.support,
          options.reason || ""
        );
      }

      const receipt = await tx.wait();
      return {
        casting: false,
        error: null,
        success: true,
        txHash: receipt?.hash,
      };
    } catch (err) {
      console.error("Error casting vote:", err);
      return {
        casting: false,
        error: err instanceof Error ? err.message : "Failed to cast vote",
        success: false,
      };
    }
  };
}
