"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import WalletButton from "@/components/WalletButton";
import ProposalList from "@/components/ProposalList";
import CreateProposal from "@/components/CreateProposal";
import { useTokenBalance } from "@/hooks/useGovernance";

// Type declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function Home() {
  const [connected, setConnected] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [showCreateProposal, setShowCreateProposal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { balance, votes } = useTokenBalance(provider, account);

  useEffect(() => {
    // Check if wallet is already connected
    const checkWalletConnection = async () => {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({
            method: "eth_accounts",
          });
          if (accounts.length > 0) {
            handleConnect(accounts[0]);
          }
        } catch (error) {
          console.error("Error checking wallet connection:", error);
        }
      }
    };

    checkWalletConnection();
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          handleDisconnect();
        } else {
          handleConnect(accounts[0]);
        }
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      };
    }
  }, []);

  const handleConnect = async (address?: string) => {
    try {
      setError(null);
      if (typeof window === "undefined" || !window.ethereum) {
        setError("Please install MetaMask!");
        return;
      }

      const newProvider = new ethers.BrowserProvider(window.ethereum);
      
      // Request account access
      await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const newSigner = await newProvider.getSigner();
      const account = address || (await newSigner.getAddress());

      setProvider(newProvider);
      setSigner(newSigner);
      setAccount(account);
      setConnected(true);
    } catch (err) {
      console.error("Error connecting wallet:", err);
      setError(err instanceof Error ? err.message : "Failed to connect wallet");
    }
  };

  const handleDisconnect = () => {
    setConnected(false);
    setAccount(null);
    setProvider(null);
    setSigner(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-800 border-b border-gray-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">
              DAO
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">DAO Governance</h1>
              <p className="text-xs text-gray-400">Decentralized Voting Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {connected && account && (
              <>
                <div className="text-right">
                  <div className="text-sm text-gray-400">Balance</div>
                  <div className="text-lg font-semibold text-white">{balance} GOV</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-400">Voting Power</div>
                  <div className="text-lg font-semibold text-green-400">{votes}</div>
                </div>
              </>
            )}
            <WalletButton
              connected={connected}
              account={account}
              onConnect={() => handleConnect()}
              onDisconnect={handleDisconnect}
            />
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-900 border-b border-red-700 text-red-200 px-4 py-3">
          <div className="max-w-7xl mx-auto">{error}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        {!connected ? (
          <div className="text-center py-16">
            <h2 className="text-4xl font-bold text-white mb-4">Welcome to DAO Governance</h2>
            <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
              Connect your wallet to participate in decentralized decision-making. Vote on proposals, 
              create new ones, and shape the future of the protocol.
            </p>
            <button
              onClick={() => handleConnect()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition"
            >
              Connect Wallet to Begin
            </button>
          </div>
        ) : (
          <>
            {/* Create Proposal Section */}
            <div className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-white">Create Proposal</h2>
                <button
                  onClick={() => setShowCreateProposal(!showCreateProposal)}
                  className="text-blue-400 hover:text-blue-300 text-sm font-semibold"
                >
                  {showCreateProposal ? "Hide" : "Show"}
                </button>
              </div>
              {showCreateProposal && (
                <CreateProposal
                  provider={provider}
                  signer={signer}
                />
              )}
            </div>

            {/* Proposals Section */}
            <div>
              <h2 className="text-3xl font-bold text-white mb-6">Active Proposals</h2>
              <ProposalList
                provider={provider}
                signer={signer}
                account={account}
              />
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-700 bg-gray-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-400 text-sm">
          <p>© 2024 DAO Governance Platform. Built with ❤️ on Ethereum</p>
        </div>
      </footer>
    </main>
  );
}
