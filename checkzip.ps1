$zip = Get-Item 'soundlit2.zip'
Write-Output "File: $($zip.Name)"
Write-Output "Size: $([math]::Round($zip.Length / 1MB, 2)) MB"
Write-Output "Created: $($zip.CreationTime)"
