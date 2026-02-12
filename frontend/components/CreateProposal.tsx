"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { GOVERNOR_ABI, VotingType, votingTypeNames } from "@/utils/contracts";
import { encodeProposalDescription } from "@/utils/formatting";

interface CreateProposalProps {
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  onProposalCreated?: () => void;
}

export default function CreateProposal({
  provider,
  signer,
}: CreateProposalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [votingType, setVotingType] = useState<VotingType>(VotingType.Standard);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !description.trim()) {
      setError("Please fill in all fields");
      return;
    }

    if (!signer) {
      setError("Please connect your wallet");
      return;
    }

    try {
      setLoading(true);

      const governor = new ethers.Contract(
        process.env.NEXT_PUBLIC_GOVERNOR_ADDRESS!,
        GOVERNOR_ABI,
        signer
      );

      // Create proposal with minimal execution data
      const targets: string[] = [];
      const values: number[] = [];
      const calldatas: string[] = [];
      const descriptionText = encodeProposalDescription(title, description);

      const tx = await governor.proposeWithVotingType(
        targets,
        values,
        calldatas,
        descriptionText,
        votingType
      );

      const receipt = await tx.wait();
      
      alert(`Proposal created successfully!\nTransaction: ${receipt?.hash}`);

      // Reset form
      setTitle("");
      setDescription("");
      setVotingType(VotingType.Standard);
    } catch (err) {
      console.error("Error creating proposal:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create proposal. Make sure you have enough voting power (at least 1 GOV token)."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!signer) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-2xl">
        <p className="text-gray-400">Please connect your wallet to create a proposal</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-2xl">
      <h3 className="text-2xl font-bold mb-6">Create New Proposal</h3>

      {error && (
        <div className="mb-4 p-4 bg-red-900 border border-red-700 rounded text-red-200 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Proposal Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Increase Governance Token Supply"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the proposal details and rationale..."
            rows={6}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">
            {description.length} / 5000 characters
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Voting Mechanism</label>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(votingTypeNames).map(([typeValue, typeName]: [string, string]) => {
              const vType = parseInt(typeValue) as VotingType;
              return (
                <button
                  key={typeValue}
                  type="button"
                  onClick={() => setVotingType(vType)}
                  className={`p-4 rounded border-2 text-left transition ${
                    votingType === vType
                      ? "border-blue-500 bg-blue-900 text-white"
                      : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                  }`}
                  disabled={loading}
                >
                  <div className="font-semibold">{typeName.split(" ")[0]}</div>
                  <div className="text-sm">{typeName.substring(typeName.indexOf("("))}</div>
                </button>
              );
            })}
          </div>

          {votingType === VotingType.Quadratic && (
            <p className="text-xs text-gray-400 mt-2">
              💡 Quadratic voting reduces whale influence. The cost to cast votes is (number of votes)².
              For example, casting 9 votes costs 81 tokens.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded transition"
        >
          {loading ? "Creating Proposal..." : "Create Proposal"}
        </button>
      </form>

      <p className="text-xs text-gray-500 mt-4">
        ℹ️ You need at least 1 GOV token to create a proposal.
      </p>
    </div>
  );
}
