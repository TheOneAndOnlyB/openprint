# OpenPrint GitHub Deployment Script
# This script initializes Git, commits the project, and pushes to GitHub.
# Run this on a machine with Git installed.

$ErrorActionPreference = "Stop"

$GitHubUsername = "TheOneAndOnlyB"
$RepoName = "openprint"
$RepoUrl = "https://github.com/$GitHubUsername/$RepoName.git"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "💾 OpenPrint GitHub Deployment" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Initialize Git repository
if (Test-Path "$RootDir\.git") {
    Write-Host "✓ Git repository already initialized" -ForegroundColor Green
} else {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    Push-Location $RootDir
    git init
    git config user.email "you@example.com"
    git config user.name "OpenPrint Developer"
    Pop-Location
    Write-Host "✓ Git repository initialized" -ForegroundColor Green
}

# Step 2: Add GitHub remote
Push-Location $RootDir
$remoteUrl = git remote get-url origin 2>$null

if ($remoteUrl -eq $RepoUrl) {
    Write-Host "✓ Remote origin already set correctly" -ForegroundColor Green
} else {
    Write-Host "Adding GitHub remote..." -ForegroundColor Yellow
    if ($remoteUrl) {
        git remote remove origin
    }
    git remote add origin $RepoUrl
    Write-Host "✓ Remote origin set to: $RepoUrl" -ForegroundColor Green
}

# Step 3: Add all files
Write-Host "Staging files..." -ForegroundColor Yellow
git add .
Write-Host "✓ Files staged" -ForegroundColor Green

# Step 4: Create initial commit
Write-Host "Creating initial commit..." -ForegroundColor Yellow
$commitExists = git log --oneline 2>$null | Select-Object -First 1
if ($commitExists) {
    Write-Host "✓ Repository already has commits" -ForegroundColor Green
} else {
    git commit -m "Initial commit: OpenPrint with GitHub deployment setup"
    Write-Host "✓ Initial commit created" -ForegroundColor Green
}

# Step 5: Push to GitHub
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
Write-Host ""
Write-Host "⚠️  If prompted for credentials, use:" -ForegroundColor Yellow
Write-Host "   - Username: $GitHubUsername" -ForegroundColor Gray
Write-Host "   - Password: A personal access token (not your GitHub password)" -ForegroundColor Gray
Write-Host "   - Get a token at: https://github.com/settings/tokens" -ForegroundColor Gray
Write-Host ""

git push -u origin main
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to push to main branch. Trying master..." -ForegroundColor Yellow
    git push -u origin master
}

Pop-Location

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Success! Your project is now on GitHub" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Go to: https://github.com/$GitHubUsername/$RepoName" -ForegroundColor Gray
    Write-Host "2. Click Settings > Pages" -ForegroundColor Gray
    Write-Host "3. Set Source to 'GitHub Actions'" -ForegroundColor Gray
    Write-Host "4. Set the repository variable VITE_API_BASE_URL to your API URL" -ForegroundColor Gray
    Write-Host "5. Deploy your API to Render, Railway, or another Node host" -ForegroundColor Gray
    Write-Host ""
    Write-Host "API URL format: https://yourapi.example.com" -ForegroundColor Gray
} else {
    Write-Host "❌ Push failed. Check your credentials and try again." -ForegroundColor Red
    exit 1
}
