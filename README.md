# Decentralized On-Chain Governance and Voting Platform

A complete decentralized governance solution built with Solidity, Hardhat, Next.js, and Docker. This platform enables communities to create proposals, delegate voting power, and vote using ERC-20 governance tokens with support for both standard and quadratic voting mechanisms.

## 🎯 Features

### Smart Contracts
- **GovernanceToken.sol**: ERC-20 token with voting power snapshots and delegation
- **MyGovernor.sol**: OpenZeppelin Governor framework with:
  - Standard voting (1 token = 1 vote)
  - Quadratic voting (cost = votes²)
  - Vote delegation
  - Proposal lifecycle management
  - Quorum requirements
  - Configurable voting periods

### Frontend DApp
- 🔗 MetaMask wallet integration
- 📋 Create proposals with customizable voting mechanisms
- 🗳️ Vote on active proposals
- 📊 Real-time vote tracking and visualization
- 🎨 Modern, responsive UI with Tailwind CSS
- ⏱️ Countdown timers for voting periods

### Infrastructure
- 🐳 Docker containerization for both backend and frontend
- 🤖 Hardhat local blockchain node
- 🚀 One-command deployment with docker-compose
- 📦 Automated smart contract testing

## 📋 Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development)
- MetaMask or compatible Web3 wallet

## 🚀 Quick Start

### Option 1: Using Docker (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd Decentralized-On-Chain-Governance-and-Voting-Platform
```

2. Make startup scripts executable (first time only):
```bash
chmod +x ./entrypoint.sh ./frontend-entrypoint.sh docker-setup.sh
```

3. Start all services:
```bash
docker-compose up --build
```

Or use the convenient setup script:
```bash
./docker-setup.sh
```

4. Wait for health checks to pass (about 1-2 minutes). You should see messages like:
   ```
   hardhat-node | Health check passed, node is ready
   ...
   frontend | Health check passed, frontend is ready
   ```

5. Access the DApp:
   - Frontend: http://localhost:3000
   - Hardhat Node RPC: http://localhost:8545

**What happens automatically:**
- Hardhat node launches on port 8545
- Contracts deploy automatically to local network
- Deployment addresses are shared with frontend via volume
- Frontend reads addresses and starts on port 3000
- All health checks verify services are ready

### Option 2: Local Development

1. Install root dependencies:
```bash
npm install --legacy-peer-deps
```

2. Install frontend dependencies:
```bash
cd frontend
npm install --legacy-peer-deps
cd ..
```

3. Start Hardhat node:
```bash
npm run node
```

4. In another terminal, deploy contracts:
```bash
npm run deploy
```

5. In another terminal, start frontend:
```bash
cd frontend
npm run dev
```

## 📖 Usage Guide

### Connecting Your Wallet

1. Click "Connect Wallet" button
2. Approve MetaMask connection
3. Switch to local Hardhat network if needed

### Creating a Proposal

1. Click "Create New Proposal"
2. Enter proposal title and description
3. Select voting mechanism:
   - **Standard Voting**: Simple 1 token = 1 vote
   - **Quadratic Voting**: Voting power = √(tokens spent), Cost = votes²
4. Submit proposal

### Voting on Proposals

1. Find an active proposal
2. Click one of the voting buttons:
   - **Vote For**: Support the proposal
   - **Vote Against**: Oppose the proposal
   - **Abstain**: Neutral stance
3. Confirm transaction in MetaMask

### Delegating Voting Power

Via the contract interface or MetaMask, call delegate function to assign your voting power to another address.

## 📁 Project Structure

```
.
├── contracts/                 # Solidity smart contracts
│   ├── GovernanceToken.sol   # ERC-20 with voting power
│   └── MyGovernor.sol        # Governor with voting mechanisms
├── scripts/
│   └── deploy.js             # Deployment script
├── test/
│   └── Governance.test.js    # Comprehensive test suite
├── frontend/                  # Next.js frontend application
│   ├── app/
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Main page
│   │   └── globals.css       # Global styles
│   ├── components/
│   │   ├── WalletButton.tsx  # Wallet connection
│   │   ├── ProposalList.tsx  # Proposal listing
│   │   ├── ProposalItem.tsx  # Individual proposal
│   │   └── CreateProposal.tsx# Proposal creation
│   ├── package.json
│   └── next.config.js
├── Dockerfile.hardhat        # Hardhat node container
├── Dockerfile.frontend       # Frontend container
├── docker-compose.yml        # Service orchestration
├── hardhat.config.js         # Hardhat configuration
├── .env.example              # Example environment variables
└── README.md                 # This file
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Private key for contract deployment (test account only)
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

# RPC URLs
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
NEXT_PUBLIC_RPC_URL=http://localhost:8545

# Contract addresses (auto-populated after deployment)
NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_GOVERNOR_ADDRESS=0x...

# Etherscan API key (for verification)
ETHERSCAN_API_KEY=YOUR_KEY
```

## 🧪 Running Tests

```bash
npm test
```

Tests cover:
- Token minting and transfers
- Vote delegation
- Proposal creation and lifecycle
- Standard and quadratic voting
- Quorum requirements
- Voting period enforcement
- Event emissions
- Snapshot voting power

## 🔐 Security Considerations

1. **Development Only**: This implementation uses the default private key for testing. Never use real funds.
2. **Audit**: Before production deployment, have your contracts audited by security professionals.
3. **Token Minting**: In production, implement proper access controls for token minting.
4. **Quorum**: Adjust quorum percentage based on your governance needs.
5. **Voting Period**: Configure voting delay and period for your use case.

## 📊 Smart Contract Details

### GovernanceToken.sol

- **Total Supply**: Configurable via minting
- **Decimals**: 18
- **Features**:
  - ERC20Votes: Automatic voting power snapshots
  - ERC20Permit: Gasless token approvals
  - Delegation: Transfer voting power without transferring tokens

### MyGovernor.sol

- **Voting Delay**: 1 block (~12 seconds)
- **Voting Period**: 45,818 blocks (~7 days on mainnet, ~2 hours on test networks)
- **Quorum**: 4% of total token supply
- **Proposal Threshold**: 1 token (configurable)

#### Proposal States
- **Pending**: Proposal created, voting not started
- **Active**: Voting period ongoing
- **Canceled**: Proposal canceled
- **Defeated**: Did not meet quorum or failed vote
- **Succeeded**: Met quorum and vote passed
- **Queued**: Ready for execution
- **Expired**: Execution window passed
- **Executed**: Proposal executed

#### Voting Mechanisms

**Standard Voting**:
- Formula: Voting Power = Token Balance
- Cost: 1:1 (1 token = 1 vote)

**Quadratic Voting**:
- Formula: Voting Power = √(tokens committed)
- Cost: Quadratic (voting for 9 options costs 81 tokens)
- Benefits: Reduces whale influence, more equitable

## 🚢 Deployment

### To Sepolia Testnet

1. Get Sepolia ETH from a faucet
2. Update `.env` with your account's private key
3. Run:
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

### To Mainnet (Production)

⚠️ **WARNING**: Only deploy to mainnet with thoroughly audited contracts and after extensive testing.

```bash
npx hardhat run scripts/deploy.js --network mainnet
```

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Write tests
4. Submit a pull request

## 📝 License

MIT License - See LICENSE file for details

## 🔗 Resources

- [OpenZeppelin Governor Documentation](https://docs.openzeppelin.com/contracts/5.x/governance)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/v6/)
- [Solidity Documentation](https://docs.soliditylang.org/)

## 🐛 Troubleshooting

### Docker Setup Issues

**Startup scripts not found:**
```bash
chmod +x ./entrypoint.sh ./frontend-entrypoint.sh ./docker-setup.sh
docker-compose up --build
```

**Services not becoming healthy:**
- Check logs: `docker-compose logs -f hardhat-node`
- Check frontend logs: `docker-compose logs -f frontend`
- Wait longer (first startup can take 2-3 minutes)
- Verify ports 8545 and 3000 are not already in use

**Clear and rebuild everything:**
```bash
docker-compose down -v
docker system prune -a
docker-compose up --build --no-cache
```

**Check what's deployed:**
```bash
cat frontend/deployments/addresses.json
```

**View detailed logs:**
```bash
docker-compose logs -f
# Or specific service:
docker-compose logs -f hardhat-node
```

### MetaMask connection failed
- Ensure MetaMask is installed
- Check if Hardhat node is running on port 8545
- Add local network to MetaMask:
  - RPC URL: http://localhost:8545
  - Chain ID: 31337
  - Currency: ETH
- Make sure frontend has loaded successfully at http://localhost:3000

### Proposal creation fails
- Ensure you have at least 1 GOV token (check balance in UI)
- Check if you delegated voting power to yourself
- Verify contract addresses loaded correctly at http://localhost:3000
- Check browser console (F12) for error messages

### Votes not appearing
- Wait for block confirmation (a few seconds)
- Refresh the page
- Check browser console for errors (F12)
- Ensure you're on the correct network (Hardhat local)
- Check Frontend logs: `docker-compose logs frontend`

## 📞 Support

For issues or questions, please open a GitHub issue or contact the development team.

---

**Happy Governing! 🏛️**
