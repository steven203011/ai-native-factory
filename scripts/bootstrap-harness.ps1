<#
.SYNOPSIS
  Install the AI-Native Factory harness (agents, skills, memories, governance docs, and validator)
  into any existing local repository without overwriting customized files by default.

.EXAMPLE
  .\scripts\bootstrap-harness.ps1 -TargetPath "C:\Users\you\my-app"
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$TargetPath,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$SourceRoot = Resolve-Path (Join-Path $PSScriptRoot '..')

if (-not (Test-Path $TargetPath)) {
  throw "TargetPath does not exist: $TargetPath"
}

$ResolvedTarget = Resolve-Path $TargetPath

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

$Copied = 0
$Skipped = 0

function Copy-SafeItem {
  param([string]$Src, [string]$Dst)

  if (Test-Path $Src -PathType Container) {
    New-Item -ItemType Directory -Path $Dst -Force | Out-Null
    Get-ChildItem -Path $Src -Force | ForEach-Object {
      Copy-SafeItem -Src $_.FullName -Dst (Join-Path $Dst $_.Name)
    }
    return
  }

  $Parent = Split-Path -Parent $Dst
  if (-not (Test-Path $Parent)) {
    New-Item -ItemType Directory -Path $Parent -Force | Out-Null
  }

  if ((Test-Path $Dst) -and (-not $Force)) {
    Write-Host "  SKIP (exists): $Dst"
    $script:Skipped++
    return
  }

  Copy-Item -Path $Src -Destination $Dst -Force
  Write-Host "  COPY: $Dst"
  $script:Copied++
}

Write-Host "Bootstrapping AI-Native Factory harness into $ResolvedTarget ..."
foreach ($rel in $RelativePaths) {
  $srcPath = Join-Path $SourceRoot $rel
  $dstPath = Join-Path $ResolvedTarget $rel
  if (Test-Path $srcPath) {
    Copy-SafeItem -Src $srcPath -Dst $dstPath
  }
}

Write-Host "`nDone! Copied: $Copied file(s), Skipped: $Skipped existing file(s)."
Write-Host "Next step: open $ResolvedTarget in GitHub Copilot CLI and run /start-feature or node scripts/validate-harness.mjs."
