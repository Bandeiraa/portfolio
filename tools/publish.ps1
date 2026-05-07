$ErrorActionPreference = "Stop"

function Run-Git {
  param(
    [Parameter(Mandatory = $true)]
    [string[]] $GitArgs
  )

  & git @GitArgs
  if ($LASTEXITCODE -ne 0) {
    throw ("git " + ($GitArgs -join " ") + " failed with exit code " + $LASTEXITCODE)
  }
}

if (-not (Test-Path ".git")) {
  Run-Git -GitArgs @("init")
}

Run-Git -GitArgs @("add", ".")

# Create initial commit (ignore if nothing to commit)
& git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  Run-Git -GitArgs @("commit", "-m", "first commit")
}

Run-Git -GitArgs @("branch", "-M", "main")

$remoteUrl = "https://github.com/Bandeiraa/portfolio.git"
$remotes = & git remote
if ($LASTEXITCODE -ne 0) { throw "git remote failed" }

if ($remotes -contains "origin") {
  Run-Git -GitArgs @("remote", "set-url", "origin", $remoteUrl)
} else {
  Run-Git -GitArgs @("remote", "add", "origin", $remoteUrl)
}

Run-Git -GitArgs @("push", "-u", "origin", "main")

