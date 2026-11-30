param([string]$Message = "feat: 12 filament colours, version switch inside 3D, print cross-section, lighter models")
$ErrorActionPreference = 'Stop'
# Pushes the current HEAD to GitHub through the REST API.
# Needed when github.com:443 is unreachable but api.github.com still answers.
# Blob shas are content addressed, so the remote tree and the local tree can be
# compared directly: only files whose content differs are uploaded.
$token = (Get-Content .cache/gh-token.txt -Raw).Trim()
$headers = @{ Authorization = "Bearer $token"; 'User-Agent' = 'dsh'; 'Accept' = 'application/vnd.github+json'; 'Content-Type' = 'application/json' }
$api = 'https://api.github.com/repos/ardesp0630/knowing-stone'
$ref = Invoke-RestMethod "$api/git/ref/heads/main" -Headers $headers
$headSha = $ref.object.sha
$base = Invoke-RestMethod "$api/git/commits/$headSha" -Headers $headers
$remoteTree = Invoke-RestMethod "$api/git/trees/$($base.tree.sha)?recursive=1" -Headers $headers
$remote = @{}
foreach ($item in $remoteTree.tree) { if ($item.type -eq 'blob') { $remote[$item.path] = $item.sha } }
$local = @{}
$rawTree = (git -c core.quotepath=false ls-tree -r -z HEAD) -join "`n"
foreach ($record in $rawTree.Split([char]0)) {
  if (-not $record.Trim()) { continue }
  $tabIndex = $record.IndexOf("`t")
  $meta = $record.Substring(0, $tabIndex) -split ' '
  $path = $record.Substring($tabIndex + 1)
  $local[$path] = @{ sha = $meta[2]; mode = $meta[0] }
}
$entries = @()
$uploaded = 0
foreach ($path in $local.Keys) {
  $item = $local[$path]
  if ($remote.ContainsKey($path) -and $remote[$path] -eq $item.sha) { continue }
  $bytes = [IO.File]::ReadAllBytes((Join-Path (Get-Location) $path))
  $body = @{ content = [Convert]::ToBase64String($bytes); encoding = 'base64' } | ConvertTo-Json -Compress
  $blob = Invoke-RestMethod "$api/git/blobs" -Method Post -Headers $headers -Body $body
  $entries += @{ path = $path; mode = $item.mode; type = 'blob'; sha = $blob.sha }
  $uploaded++
}
foreach ($path in $remote.Keys) {
  if ($local.ContainsKey($path)) { continue }
  $entries += @{ path = $path; mode = '100644'; type = 'blob'; sha = $null }
}
"uploaded $uploaded blob(s), removed $(@($remote.Keys | Where-Object { -not $local.ContainsKey($_) }).Count) path(s)"
if ($entries.Count -eq 0) { "nothing to push"; exit 0 }
$treeBody = @{ base_tree = $base.tree.sha; tree = $entries } | ConvertTo-Json -Depth 5 -Compress
$tree = Invoke-RestMethod "$api/git/trees" -Method Post -Headers $headers -Body $treeBody
$commitBody = @{ message = $Message; tree = $tree.sha; parents = @($headSha) } | ConvertTo-Json -Depth 4 -Compress
$new = Invoke-RestMethod "$api/git/commits" -Method Post -Headers $headers -Body $commitBody
$update = @{ sha = $new.sha; force = $false } | ConvertTo-Json -Compress
$updated = Invoke-RestMethod "$api/git/refs/heads/main" -Method Patch -Headers $headers -Body $update
"pushed $($updated.object.sha)"