#!/bin/bash
set -e

echo "Starting Hardhat node..."
npx hardhat node &
HARDHAT_PID=$!

# Wait for the node to be ready (max 60 seconds)
echo "Waiting for Hardhat node to be ready..."
RETRY_COUNT=0
MAX_RETRIES=60
while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  if curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
    http://localhost:8545 > /dev/null 2>&1; then
    echo "Hardhat node is ready!"
    break
  fi
  RETRY_COUNT=$((RETRY_COUNT + 1))
  echo "Attempt $RETRY_COUNT/$MAX_RETRIES: Node not ready, waiting..."
  sleep 1
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
  echo "Hardhat node failed to start"
  kill $HARDHAT_PID 2>/dev/null || true
  exit 1
fi

# Deploy contracts
echo "Deploying contracts..."
if npx hardhat run scripts/deploy.js --network localhost; then
  echo "Deployment successful!"
else
  echo "Deployment failed!"
  kill $HARDHAT_PID 2>/dev/null || true
  exit 1
fi

# Keep the container running
echo "Hardhat node is running. Keeping container alive..."
wait $HARDHAT_PID
