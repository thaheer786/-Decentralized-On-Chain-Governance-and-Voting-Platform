"use client";

interface WalletButtonProps {
  connected: boolean;
  account: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export default function WalletButton({
  connected,
  account,
  onConnect,
  onDisconnect,
}: WalletButtonProps) {
  const formatAddress = (address: string) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <div>
      {connected && account ? (
        <div className="flex items-center gap-4">
          <span
            data-testid="user-address"
            className="text-gray-300 font-mono text-sm"
          >
            Connected: {formatAddress(account)}
          </span>
          <button
            onClick={onDisconnect}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          data-testid="connect-wallet-button"
          onClick={onConnect}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Connect Wallet
        </button>
      )}
    </div>
  );
}
