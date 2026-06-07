#!/bin/bash

# OpenPrint GitHub Deployment Script
# This script initializes Git, commits the project, and pushes to GitHub.
# Run this on a machine with Git installed.

set -e

GITHUB_USERNAME="TheOneAndOnlyB"
REPO_NAME="openprint"
REPO_URL="https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "💾 OpenPrint GitHub Deployment"
echo "================================"
echo ""

# Step 1: Initialize Git repository
if [ -d "$ROOT_DIR/.git" ]; then
    echo "✓ Git repository already initialized"
else
    echo "Initializing Git repository..."
    cd "$ROOT_DIR"
    git init
    git config user.email "you@example.com"
    git config user.name "OpenPrint Developer"
    echo "✓ Git repository initialized"
fi

# Step 2: Add GitHub remote
cd "$ROOT_DIR"
REMOTE_URL=$(git remote get-url origin 2>/dev/null || echo "")

if [ "$REMOTE_URL" = "$REPO_URL" ]; then
    echo "✓ Remote origin already set correctly"
else
    echo "Adding GitHub remote..."
    if [ ! -z "$REMOTE_URL" ]; then
        git remote remove origin
    fi
    git remote add origin "$REPO_URL"
    echo "✓ Remote origin set to: $REPO_URL"
fi

# Step 3: Add all files
echo "Staging files..."
git add .
echo "✓ Files staged"

# Step 4: Create initial commit
echo "Creating commit..."
COMMIT_EXISTS=$(git log --oneline 2>/dev/null | head -1 || echo "")
if [ ! -z "$COMMIT_EXISTS" ]; then
    echo "✓ Repository already has commits"
else
    git commit -m "Initial commit: OpenPrint with GitHub deployment setup"
    echo "✓ Initial commit created"
fi

# Step 5: Push to GitHub
echo "Pushing to GitHub..."
echo ""
echo "⚠️  If prompted for credentials, use:"
echo "   - Username: $GITHUB_USERNAME"
echo "   - Password: A personal access token (not your GitHub password)"
echo "   - Get a token at: https://github.com/settings/tokens"
echo ""

if git push -u origin main 2>/dev/null; then
    :
else
    echo "Failed to push to main branch. Trying master..."
    git push -u origin master
fi

echo ""
echo "✓ Success! Your project is now on GitHub"
echo ""
echo "Next steps:"
echo "1. Go to: https://github.com/$GITHUB_USERNAME/$REPO_NAME"
echo "2. Click Settings > Pages"
echo "3. Set Source to 'GitHub Actions'"
echo "4. Set the repository variable VITE_API_BASE_URL to your API URL"
echo "5. Deploy your API to Render, Railway, or another Node host"
echo ""
echo "API URL format: https://yourapi.example.com"
