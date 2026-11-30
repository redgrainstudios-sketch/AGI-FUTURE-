$ErrorActionPreference = "Stop"
$ServerDir = $PSScriptRoot
Set-Location $ServerDir
Write-Host "=== AGI FUTURE | Windows local mode ===" -ForegroundColor Cyan
Write-Host "API binds to 127.0.0.1 only; it is not exposed to the network."
if (-not (Get-Command python -ErrorAction SilentlyContinue)) { throw "Python 3.11+ is required." }
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) { throw "Install Ollama for Windows, then reopen PowerShell." }
if (-not (Test-Path ".env")) { Copy-Item ".env.example" ".env"; Write-Host "Created local server .env." }
$envText = Get-Content ".env" -Raw
if ($envText -notmatch "(?m)^AGI_AUTH_REQUIRED=false\s*$") { throw "Local-only script requires AGI_AUTH_REQUIRED=false in .env. Never use this on a network-facing server." }
$venvPython = Join-Path $ServerDir ".venv\Scripts\python.exe"
if (-not (Test-Path $venvPython)) { python -m venv .venv }
& $venvPython -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw "Python dependency installation failed." }
$ready = $false
try { Invoke-RestMethod "http://127.0.0.1:11434/api/tags" -TimeoutSec 3 | Out-Null; $ready = $true } catch {}
if (-not $ready) { Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Hidden; Start-Sleep -Seconds 4; try { Invoke-RestMethod "http://127.0.0.1:11434/api/tags" -TimeoutSec 5 | Out-Null; $ready = $true } catch {} }
if (-not $ready) { throw "Ollama did not start. Open the Ollama app and run this script again." }
$tags = Invoke-RestMethod "http://127.0.0.1:11434/api/tags"
$found = @($tags.models | Where-Object { $_.name -like "qwen2.5:3b*" }).Count -gt 0
if (-not $found) { Write-Host "Model missing. When Wi-Fi is available run: ollama pull qwen2.5:3b" -ForegroundColor Yellow; throw "Model missing; no automatic download was started." }
Write-Host "Starting API at http://127.0.0.1:8000"
Write-Host "Health check: http://127.0.0.1:8000/health"
& $venvPython -m uvicorn app:app --host 127.0.0.1 --port 8000