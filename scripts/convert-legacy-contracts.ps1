$ErrorActionPreference = 'Stop'
$sourceRoot = (Resolve-Path -LiteralPath 'tmp\mapersonalakte\MA Personalakten').Path
$outputRoot = Join-Path (Resolve-Path -LiteralPath 'tmp').Path 'legacy-contract-docx'
New-Item -ItemType Directory -Force -Path $outputRoot | Out-Null

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  Get-ChildItem -LiteralPath $sourceRoot -File -Filter '*.doc' | Where-Object { $_.Name -match '(?i)vertrag' } | ForEach-Object {
    $inputPath = $_.FullName
    $base = [IO.Path]::GetFileNameWithoutExtension($_.Name)
    $safe = ($base -replace '[^A-Za-z0-9ÄÖÜäöüß._-]+', '_').Trim('_')
    $outputPath = Join-Path $outputRoot ($safe + '.docx')
    $document = $word.Documents.Open($inputPath, $false, $true)
    try {
      $document.SaveAs2($outputPath, 16)
      Write-Output $outputPath
    } finally {
      $document.Close($false)
    }
  }
} finally {
  $word.Quit()
  [Runtime.InteropServices.Marshal]::FinalReleaseComObject($word) | Out-Null
}
