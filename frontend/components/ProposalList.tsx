"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import ProposalItem from "./ProposalItem";
import { useGovernanceProposals } from "@/hooks/useGovernance";
import { Proposal } from "@/utils/contracts";

interface ProposalListProps {
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  account: string | null;
}

export default function ProposalList({ provider, signer, account }: ProposalListProps) {
  const { proposals, loading, error, refetch } = useGovernanceProposals(provider, account);
  const [filteredProposals, setFilteredProposals] = useState<Proposal[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "ended">("all");

  useEffect(() => {
    let filtered = proposals;
    if (filter === "active") {
      filtered = proposals.filter((p: Proposal) => p.status === "Active");
    } else if (filter === "ended") {
      filtered = proposals.filter((p: Proposal) => p.status !== "Active" && p.status !== "Pending");
    }
    setFilteredProposals(filtered);
  }, [proposals, filter]);

  if (!provider || !account) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-8">
        <p className="text-gray-400">Please connect your wallet to view proposals</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          All Proposals
        </button>
        <button
          onClick={() => setFilter("active")}
          className={`px-4 py-2 rounded ${
            filter === "active"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          Active
        </button>
        <button
          onClick={() => setFilter("ended")}
          className={`px-4 py-2 rounded ${
            filter === "ended"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          Ended
        </button>
        <button
          onClick={refetch}
          disabled={loading}
          className="ml-auto px-4 py-2 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="bg-red-900 border border-red-700 rounded-lg p-4 text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-gray-400">Loading proposals...</p>
        </div>
      ) : filteredProposals.length === 0 ? (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 text-center">
          <p className="text-gray-400">
            {filter === "all"
              ? "No proposals found"
              : `No ${filter} proposals found`}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredProposals.map((proposal: Proposal) => (
            <ProposalItem
              key={proposal.id}
              proposal={proposal}
              account={account}
              provider={provider}
              signer={signer}
              onVoteSuccess={refetch}
            />
          ))}
        </div>
      )}
    </div>
  );
}
