"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { Proposal, ProposalState, VotingType, GOVERNOR_ABI } from "@/utils/contracts";
import { calculateTimeRemaining, getProposalStatusColor, getProposalStatusBg, votingTypeNames } from "@/utils/formatting";

interface ProposalItemProps {
  proposal: Proposal;
  account: string;
  provider: ethers.BrowserProvider;
  signer: ethers.Signer | null;
  onVoteSuccess?: () => void;
}

export default function ProposalItem({
  proposal,
  account,
  provider,
  signer,
  onVoteSuccess,
}: ProposalItemProps) {
  const [voting, setVoting] = useState(false);
  const [voted, setVoted] = useState(false);
  const [votingType, setVotingType] = useState<"standard" | "quadratic">("standard");
  const [quadraticVotes, setQuadraticVotes] = useState("1");

  const totalVotes =
    BigInt(proposal.forVotes || 0) +
    BigInt(proposal.againstVotes || 0) +
    BigInt(proposal.abstainVotes || 0);
  const forPercentage =
    totalVotes > 0n ? (BigInt(proposal.forVotes || 0) * 100n) / totalVotes : 0n;
  const againstPercentage =
    totalVotes > 0n ? (BigInt(proposal.againstVotes || 0) * 100n) / totalVotes : 0n;
  const abstainPercentage =
    totalVotes > 0n ? (BigInt(proposal.abstainVotes || 0) * 100n) / totalVotes : 0n;

  const isActive = proposal.statusEnum === ProposalState.Active;
  const timeRemaining = calculateTimeRemaining(proposal.endBlock, proposal.startBlock);

  const handleVote = async (support: 0 | 1 | 2) => {
    if (!signer) {
      alert("Please connect your wallet first");
      return;
    }

    try {
      setVoting(true);
      const governor = new ethers.Contract(
        process.env.NEXT_PUBLIC_GOVERNOR_ADDRESS!,
        GOVERNOR_ABI,
        signer
      );

      let tx;
      if (proposal.votingType === VotingType.Quadratic && votingType === "quadratic") {
        // Quadratic voting
        const votes = parseInt(quadraticVotes) || 1;
        tx = await governor.castQuadraticVote(
          proposal.id,
          support,
          votes,
          ""
        );
      } else {
        // Standard voting
        tx = await governor.castVoteWithReason(proposal.id, support, "");
      }

      await tx.wait();
      alert("Vote submitted successfully!");
      setVoted(true);
      if (onVoteSuccess) {
        onVoteSuccess();
      }
    } catch (error) {
      console.error("Voting error:", error);
      alert(error instanceof Error ? error.message : "Failed to cast vote");
    } finally {
      setVoting(false);
    }
  };

  return (
    <div
      data-testid="proposal-list-item"
      className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-white mb-2">
            {proposal.title}
          </h3>
          <div className="flex gap-4 flex-wrap text-sm text-gray-400">
            <span className={`px-3 py-1 rounded-full ${getProposalStatusBg(proposal.status)}`}>
              {proposal.status}
            </span>
            <span className="px-3 py-1 bg-gray-700 rounded-full">
              {votingTypeNames[proposal.votingType]}
            </span>
            {isActive && (
              <span className="px-3 py-1 bg-green-900 text-green-300 rounded-full">
                {timeRemaining.days}d {timeRemaining.hours}h {timeRemaining.minutes}m remaining
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gray-400">Vote Results</span>
          <span className="text-gray-400">
            Total: {totalVotes > 0 ? ethers.formatEther(totalVotes) : "0"} GOV
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-green-400">For</span>
              <span>{forPercentage.toString()}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full"
                style={{ width: `${forPercentage}%` }}
              />
            </div>
            <span className="text-xs text-gray-500">
              {proposal.forVotes} votes
            </span>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-red-400">Against</span>
              <span>{againstPercentage.toString()}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-red-500 h-2 rounded-full"
                style={{ width: `${againstPercentage}%` }}
              />
            </div>
            <span className="text-xs text-gray-500">
              {proposal.againstVotes} votes
            </span>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-yellow-400">Abstain</span>
              <span>{abstainPercentage.toString()}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-yellow-500 h-2 rounded-full"
                style={{ width: `${abstainPercentage}%` }}
              />
            </div>
            <span className="text-xs text-gray-500">
              {proposal.abstainVotes} votes
            </span>
          </div>
        </div>
      </div>

      {isActive && !voted && (
        <div className="border-t border-gray-700 pt-6">
          <p className="text-sm text-gray-400 mb-4">Cast your vote:</p>

          {proposal.votingType === VotingType.Quadratic && (
            <div className="mb-4 space-y-3">
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Voting Mechanism
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setVotingType("standard")}
                    className={`flex-1 px-3 py-2 rounded text-sm ${
                      votingType === "standard"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-gray-300"
                    }`}
                  >
                    Standard
                  </button>
                  <button
                    onClick={() => setVotingType("quadratic")}
                    className={`flex-1 px-3 py-2 rounded text-sm ${
                      votingType === "quadratic"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-700 text-gray-300"
                    }`}
                  >
                    Quadratic
                  </button>
                </div>
              </div>

              {votingType === "quadratic" && (
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Number of Votes (cost = votes²)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quadraticVotes}
                    onChange={(e) => setQuadraticVotes(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    disabled={voting}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Cost: {(parseInt(quadraticVotes) ** 2).toLocaleString()} GOV
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3">
            <button
              data-testid="vote-for-button"
              onClick={() => handleVote(1)}
              disabled={voting}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 px-4 rounded font-semibold transition"
            >
              {voting ? "Voting..." : "For"}
            </button>
            <button
              data-testid="vote-against-button"
              onClick={() => handleVote(0)}
              disabled={voting}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-2 px-4 rounded font-semibold transition"
            >
              {voting ? "Voting..." : "Against"}
            </button>
            <button
              data-testid="vote-abstain-button"
              onClick={() => handleVote(2)}
              disabled={voting}
              className="flex-1 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 text-white py-2 px-4 rounded font-semibold transition"
            >
              {voting ? "Voting..." : "Abstain"}
            </button>
          </div>
        </div>
      )}

      {voted && (
        <div className="border-t border-gray-700 pt-6">
          <p className="text-green-400 text-center">✓ Your vote has been submitted</p>
        </div>
      )}

      {!isActive && (
        <div className="border-t border-gray-700 pt-6">
          <p className="text-gray-400 text-center">This proposal is no longer active</p>
        </div>
      )}
    </div>
  );
}
