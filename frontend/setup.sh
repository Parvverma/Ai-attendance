#!/bin/bash
# setup.sh — Install all dependencies for Smart Attendance System

echo ""
echo "╔═══════════════════════════════════════════╗"
echo "║   Smart Classroom Attendance System        ║"
echo "║   Dependency Setup Script                  ║"
echo "╚═══════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Install from https://nodejs.org (v18+)"
  exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js: $NODE_VERSION"

# Install root dependencies (Electron)
echo ""
echo "📦 Installing root dependencies (Electron)..."
npm install

# Install renderer dependencies (React)
echo ""
echo "⚛️  Installing React renderer dependencies..."
cd renderer && npm install && cd ..

echo ""
echo "╔═══════════════════════════════════════════╗"
echo "║   Setup Complete!                         ║"
echo "╠═══════════════════════════════════════════╣"
echo "║                                           ║"
echo "║   To start development:                   ║"
echo "║   $ npm run dev                           ║"
echo "║                                           ║"
echo "║   Demo login: teacher@school.edu          ║"
echo "║   Password:   teacher123                  ║"
echo "║                                           ║"
echo "╚═══════════════════════════════════════════╝"
echo ""
