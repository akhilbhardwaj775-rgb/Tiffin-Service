$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $project

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host 'Node.js is required. Install the current LTS version from https://nodejs.org, then reopen PowerShell.' -ForegroundColor Yellow
    Read-Host 'Press Enter to close'
    exit 1
}

if (-not (Test-Path '.env')) {
    Copy-Item '.env.example' '.env'
    Write-Host 'Created .env from .env.example. Edit it with your MySQL password and a private admin password.' -ForegroundColor Yellow
    Write-Host 'Also import database.sql into MySQL before starting the app.' -ForegroundColor Yellow
    notepad .env
    Read-Host 'After saving .env and importing database.sql, press Enter to continue'
}

if (-not (Test-Path 'node_modules')) {
    Write-Host 'Installing app dependencies...'
    npm install
    if ($LASTEXITCODE -ne 0) { throw 'npm install failed. Check your internet connection and try again.' }
}

Write-Host 'Starting Ghar Ka Tiffin at http://localhost:3000' -ForegroundColor Green
Start-Process 'http://localhost:3000'
npm start
