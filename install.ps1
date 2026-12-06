# AI Coding Harness Kit installer for Windows PowerShell (no Node.js needed).
# Adds the four harness files and CLAUDE.md to the current directory.
# Existing files are never overwritten. For skills and more: npx ai-coding-harness-kit init
$ErrorActionPreference = 'Stop'

$base = if ($env:HARNESS_KIT_BASE) { $env:HARNESS_KIT_BASE } else { 'https://raw.githubusercontent.com/Mehedi-Hasan-Abir/ai-coding-harness-kit/main/templates' }
$today = Get-Date -Format 'yyyy-MM-dd'
$utf8 = New-Object System.Text.UTF8Encoding($false)

foreach ($f in 'AGENTS.md', 'SESSION.md', 'CHECKLIST.md', 'HANDOFF.md', 'CLAUDE.md') {
    $target = Join-Path (Get-Location) $f
    if (Test-Path $target) { Write-Host "  · skip    $f (exists)"; continue }
    $content = (Invoke-RestMethod -Uri "$base/$f") -replace '\{\{DATE\}\}', $today
    [System.IO.File]::WriteAllText($target, $content, $utf8)
    Write-Host "  + create  $f"
}

$claude = Join-Path (Get-Location) 'CLAUDE.md'
if ((Test-Path $claude) -and -not (Select-String -Path $claude -Pattern '^@AGENTS\.md' -Quiet)) {
    [System.IO.File]::AppendAllText($claude, "`n@AGENTS.md`n", $utf8)
    Write-Host "  ~ append  CLAUDE.md (@AGENTS.md)"
}

$agents = Join-Path (Get-Location) 'AGENTS.md'
if ((Test-Path $agents) -and -not (Select-String -Path $agents -Pattern 'harness-kit:workflow:start' -Quiet)) {
    Write-Host "  ! AGENTS.md existed: run 'npx ai-coding-harness-kit init' to append the harness workflow section"
}

Write-Host ""
Write-Host 'Next: ask your agent "Use the harness-setup skill to fill in AGENTS.md" and commit the files.'
Write-Host 'Docs: https://github.com/Mehedi-Hasan-Abir/ai-coding-harness-kit'
