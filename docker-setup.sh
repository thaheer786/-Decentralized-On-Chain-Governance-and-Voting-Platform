#!/bin/bash

# Docker Setup Quick Start

echo "🐳 Docker Setup - Decentralized Governance Platform"
echo "===================================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

echo "✅ Docker is installed"

# Check if docker-compose is installed
if ! command -v docker-compose &> /dev/null; then
    if ! docker compose version &> /dev/null; then
        echo "❌ Docker Compose is not installed. Please install Docker Compose."
        exit 1
    fi
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

echo "✅ Docker Compose is available"
echo ""

# Build images
echo "🔨 Building Docker images..."
$DOCKER_COMPOSE build

if [ $? -ne 0 ]; then
    echo "❌ Failed to build Docker images"
    exit 1
fi

echo "✅ Docker images built successfully"
echo ""

# Start containers
echo "🚀 Starting containers..."
$DOCKER_COMPOSE up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start containers"
    exit 1
fi

echo "✅ Containers started"
echo ""

# Wait for hardhat node to be healthy
echo "⏳ Waiting for Hardhat node to be ready..."
for i in {1..60}; do
    if $DOCKER_COMPOSE exec -T hardhat-node curl -s -X POST \
        -H "Content-Type: application/json" \
        -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
        http://localhost:8545 > /dev/null 2>&1; then
        echo "✅ Hardhat node is ready"
        break
    fi
    echo "   Attempt $i/60..."
    sleep 1
done

# Wait for frontend to be ready
echo "⏳ Waiting for frontend to be ready..."
for i in {1..60}; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        echo "✅ Frontend is ready"
        break
    fi
    echo "   Attempt $i/60..."
    sleep 1
done

echo ""
echo "🎉 All services are running!"
echo ""
echo "📋 Access the application:"
echo "   Frontend:     http://localhost:3000"
echo "   Hardhat RPC:  http://localhost:8545"
echo ""
echo "📝 Useful commands:"
echo "   View logs:     $DOCKER_COMPOSE logs -f"
echo "   Stop:          $DOCKER_COMPOSE down"
echo "   Restart:       $DOCKER_COMPOSE restart"
echo ""
