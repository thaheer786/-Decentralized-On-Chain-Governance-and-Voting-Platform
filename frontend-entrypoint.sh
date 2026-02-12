#!/bin/bash

# Create deployments directory if it doesn't exist
mkdir -p /app/frontend/deployments

# Load addresses from deployments file if it exists
if [ -f "/app/frontend/deployments/addresses.json" ]; then
    echo "Loading deployed contract addresses..."
    export NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS=$(grep -o '"governanceToken":"[^"]*' /app/frontend/deployments/addresses.json | cut -d'"' -f4)
    export NEXT_PUBLIC_GOVERNOR_ADDRESS=$(grep -o '"governor":"[^"]*' /app/frontend/deployments/addresses.json | cut -d'"' -f4)
    
    echo "Token Address: $NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS"
    echo "Governor Address: $NEXT_PUBLIC_GOVERNOR_ADDRESS"
fi

# If addresses are still empty, use defaults
if [ -z "$NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS" ]; then
    export NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS="0x0000000000000000000000000000000000000000"
fi

if [ -z "$NEXT_PUBLIC_GOVERNOR_ADDRESS" ]; then
    export NEXT_PUBLIC_GOVERNOR_ADDRESS="0x0000000000000000000000000000000000000000"
fi

echo "Starting Next.js frontend..."
echo "RPC URL: $NEXT_PUBLIC_RPC_URL"
echo "Token Address: $NEXT_PUBLIC_GOVERNANCE_TOKEN_ADDRESS"
echo "Governor Address: $NEXT_PUBLIC_GOVERNOR_ADDRESS"

cd /app/frontend
exec npm start
