<#
.SYNOPSIS
  Install the AI-Native Factory harness into either:
    - User scope (default, zero-touch): installs skills, agents, and memories into
      your local AI coding agent directories (~/.copilot, ~/.claude, ~/.agents)
      without modifying or polluting any target repository.
    - Repo scope (-TargetPath): copies the full harness into a standalone or
      greenfield repository without overwriting existing files by default.

.EXAMPLE
  # Recommended for existing / shared repos (zero git footprint, no AGENTS.md conflicts):
  .\scripts\bootstrap-harness.ps1
  .\scripts\bootstrap-harness.ps1 -Scope User -Agent all
  .\scripts\bootstrap-harness.ps1 -Scope User -Agent copilot,claude -DryRun

.EXAMPLE
  # Standalone or greenfield repo bootstrap (backward-compatible):
  .\scripts\bootstrap-harness.ps1 -TargetPath "C:\Users\you\my-app"
#>
param(
  [ValidateSet('User', 'Repo')]
  [string]$Scope,

  [string]$TargetPath,

  [ValidateSet('copilot', 'claude', 'agents', 'all')]
  [string[]]$Agent = @('copilot'),

  [string]$HomeDir = $env:USERPROFILE,

  [switch]$DryRun,

  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$SourceRoot = Resolve-Path (Join-Path $PSScriptRoot '..')

# Default scope: Repo when -TargetPath is explicitly supplied (backward-compatible),
# otherwise User (zero-touch agent-folder install).
if (-not $Scope) {
  if ($TargetPath) {
    $Scope = 'Repo'
  } else {
    $Scope = 'User'
  }
}

if ($Scope -eq 'Repo' -and -not $TargetPath) {
  throw 'Repo scope requires -TargetPath "<path-to-repo>". For zero-touch installation into agent folders, use -Scope User (the default).'
}

if ($Scope -eq 'User' -and $TargetPath) {
  throw 'Do not pass -TargetPath with -Scope User. User scope installs into your local agent directories (~/.copilot, ~/.claude, ~/.agents) without touching any repo.'
}

$Copied = 0
$Skipped = 0

function Copy-SafeItem {
  param([string]$Src, [string]$Dst)

  if (Test-Path $Src -PathType Container) {
    if (-not $DryRun) {
      New-Item -ItemType Directory -Path $Dst -Force | Out-Null
    }
    Get-ChildItem -Path $Src -Force | ForEach-Object {
      Copy-SafeItem -Src $_.FullName -Dst (Join-Path $Dst $_.Name)
    }
    return
  }

  $Parent = Split-Path -Parent $Dst
  if (-not $DryRun -and -not (Test-Path $Parent)) {
    New-Item -ItemType Directory -Path $Parent -Force | Out-Null
  }

  if ((Test-Path $Dst) -and (-not $Force)) {
    Write-Host "  SKIP (exists): $Dst"
    $script:Skipped++
    return
  }

  if ($DryRun) {
    $verb = if (Test-Path $Dst) { 'WOULD OVERWRITE' } else { 'WOULD COPY' }
    Write-Host "  ${verb}: $Dst"
  } else {
    Copy-Item -Path $Src -Destination $Dst -Force
    Write-Host "  COPY: $Dst"
  }
  $script:Copied++
}

if ($Scope -eq 'User') {
  if (-not $HomeDir) {
    $HomeDir = $HOME
  }
  if (-not (Test-Path $HomeDir)) {
    throw "HomeDir does not exist: $HomeDir"
  }
  $ResolvedHome = (Resolve-Path $HomeDir).Path

  $SelectedAgents = if ($Agent -contains 'all') {
    @('copilot', 'claude', 'agents')
  } else {
    $Agent | Select-Object -Unique
  }

  $AgentMappings = @{
    copilot = @(
      @{ Src = '.github\skills';       Dst = '.copilot\skills' },
      @{ Src = '.github\agents';       Dst = '.copilot\agents' },
      @{ Src = '.github\agent-memory'; Dst = '.copilot\agent-memory' }
    )
    claude = @(
      @{ Src = '.github\skills'; Dst = '.claude\skills' },
      @{ Src = '.github\agents'; Dst = '.claude\agents' }
    )
    agents = @(
      @{ Src = '.github\skills'; Dst = '.agents\skills' }
    )
  }

  $modeLabel = if ($DryRun) { 'Dry-run: ' } else { '' }
  Write-Host "${modeLabel}Installing AI-Native Factory harness (User scope, zero repo changes) into $ResolvedHome ..."
  foreach ($agentKey in $SelectedAgents) {
    Write-Host "`n[$agentKey]"
    foreach ($entry in $AgentMappings[$agentKey]) {
      $srcPath = Join-Path $SourceRoot $entry.Src
      $dstPath = Join-Path $ResolvedHome $entry.Dst
      if (Test-Path $srcPath) {
        Copy-SafeItem -Src $srcPath -Dst $dstPath
      }
    }
  }

  $actionWord = if ($DryRun) { 'Planned' } else { 'Copied' }
  Write-Host "`nDone! ${actionWord}: $Copied file(s), Skipped: $Skipped existing file(s)."
  Write-Host "Your repositories remain untouched — open any repo in your AI agent CLI and use skills like /start-feature alongside the repo's own AGENTS.md."
  exit 0
}

if (-not (Test-Path $TargetPath)) {
  throw "TargetPath does not exist: $TargetPath"
}

$ResolvedTarget = (Resolve-Path $TargetPath).Path

$RelativePaths = @(
  'AGENTS.md',
  '.github\agents',
  '.github\agent-memory',
  '.github\skills',
  '.github\pull_request_template.md',
  '.github\ISSUE_TEMPLATE',
  'docs',
  'evals\cases.json',
  'scripts\validate-harness.mjs',
  'scripts\eval-harness.mjs'
)

$modeLabel = if ($DryRun) { 'Dry-run: ' } else { '' }
Write-Host "${modeLabel}Bootstrapping AI-Native Factory harness (Repo scope) into $ResolvedTarget ..."
foreach ($rel in $RelativePaths) {
  $srcPath = Join-Path $SourceRoot $rel
  $dstPath = Join-Path $ResolvedTarget $rel
  if (Test-Path $srcPath) {
    Copy-SafeItem -Src $srcPath -Dst $dstPath
  }
}

$actionWord = if ($DryRun) { 'Planned' } else { 'Copied' }
Write-Host "`nDone! ${actionWord}: $Copied file(s), Skipped: $Skipped existing file(s)."
Write-Host "Next step: open $ResolvedTarget in GitHub Copilot CLI and run /start-feature or node scripts/validate-harness.mjs."
