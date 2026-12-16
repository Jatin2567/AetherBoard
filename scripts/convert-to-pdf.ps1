param(
    [string]$DocPath,
    [string]$PdfPath
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $DocPath)) {
    Write-Error "File not found: $DocPath"
    exit 1
}

Write-Host "Converting '$DocPath' to '$PdfPath'..."

$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0

try {
    # Open(FileName, ConfirmConversions, ReadOnly)
    $doc = $word.Documents.Open($DocPath, $false, $true)
    
    if (Test-Path $PdfPath) {
        Remove-Item $PdfPath -Force
    }
    
    # ExportAsFixedFormat: 17 = wdExportFormatPDF
    $doc.ExportAsFixedFormat($PdfPath, 17)
    Write-Host "Export successfully completed."
    
    # wdDoNotSaveChanges = 0
    $saveOpt = [ref]0
    $doc.Close($saveOpt)
}
catch {
    Write-Error "Error during conversion: $_"
    exit 1
}
finally {
    $quitOpt = [ref]0
    $word.Quit($quitOpt)
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
}

if (Test-Path $PdfPath) {
    $size = (Get-Item $PdfPath).Length
    Write-Host "Successfully generated PDF: $PdfPath ($size bytes)"
} else {
    Write-Error "Failed: Output PDF does not exist."
    exit 1
}
