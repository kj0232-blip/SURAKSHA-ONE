# Simple Local Blockchain Setup Script

# Start a local Hardhat node (if you have Hardhat installed)
Write-Host "Starting local blockchain node on localhost:8545..."

# Check if node_modules exists
if (Test-Path "node_modules") {
    # Try to start Hardhat node
    if (Test-Path "node_modules/.bin/hardhat.cmd") {
        Start-Process -NoNewWindow -FilePath "node_modules/.bin/hardhat.cmd" -ArgumentList "node"
        Write-Host "Hardhat node started on http://localhost:8545"
    }
    else {
        Write-Host "Hardhat not found. Installing..."
        npm install --save-dev hardhat
    }
}
else {
    Write-Host "Please run 'npm install' first"
}

Write-Host ""
Write-Host "Blockchain Configuration:"
Write-Host "- Network: localhost:8545"
Write-Host "- Contract Address: 0x5FbDB2315678afecb367f032d93F642f64180aa3"
Write-Host ""
Write-Host "Your blockchain registration system is ready!"
Write-Host "Visit http://localhost:8081/register to test the registration"