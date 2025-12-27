#!/bin/bash

# Gravity Game v0.0.3 - Publish Script
# =====================================

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "Building Gravity Game v0.0.3..."
echo ""

# Run vite build from this directory
npx vite build

echo ""
echo "Build complete! Output in: $SCRIPT_DIR/dist"
echo ""
echo "============================================"
echo "  NETLIFY DEPLOYMENT INSTRUCTIONS"
echo "============================================"
echo ""
echo "Option 1: Netlify CLI (recommended)"
echo "-----------------------------------"
echo "  1. Install Netlify CLI: npm install -g netlify-cli"
echo "  2. Login: netlify login"
echo "  3. Deploy draft: netlify deploy --dir=$SCRIPT_DIR/dist"
echo "  4. Deploy production: netlify deploy --prod --dir=$SCRIPT_DIR/dist"
echo ""
echo "Option 2: Netlify Web UI"
echo "------------------------"
echo "  1. Go to https://app.netlify.com"
echo "  2. Drag and drop the 'dist' folder onto the page"
echo "     Location: $SCRIPT_DIR/dist"
echo ""
echo "Option 3: Connect Git Repository"
echo "---------------------------------"
echo "  1. Push your repo to GitHub/GitLab/Bitbucket"
echo "  2. Go to https://app.netlify.com/start"
echo "  3. Connect your repository"
echo "  4. Set build settings:"
echo "     - Base directory: src/versions/v003"
echo "     - Build command: npx vite build"
echo "     - Publish directory: src/versions/v003/dist"
echo ""
