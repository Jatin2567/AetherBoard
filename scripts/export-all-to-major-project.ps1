$destination = "C:\Users\JATIN\Desktop\Major_Project"
if (!(Test-Path -Path $destination)) {
    New-Item -ItemType Directory -Path $destination | Out-Null
}

$filesToConvert = @(
    "AetherBoard_Title_Approval_Form.docx",
    "AetherBoard_Project_Synopsis.docx",
    "AetherBoard_Major_Project_Report.docx",
    "AetherBoard_Synopsis_Report.docx"
)

Write-Host "Copying DOCX files to $destination..."
foreach ($file in $filesToConvert) {
    if (Test-Path $file) {
        Copy-Item -Path $file -Destination (Join-Path $destination $file) -Force
        Write-Host "Copied $file"
    } else {
        Write-Warning "File not found: $file"
    }
}

Write-Host "`nInitializing Microsoft Word COM for high-fidelity PDF conversion..."
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = [Microsoft.Office.Interop.Word.WdAlertLevel]::wdAlertsNone

try {
    foreach ($file in $filesToConvert) {
        $docxPath = Join-Path $destination $file
        $pdfName = [System.IO.Path]::ChangeExtension($file, ".pdf")
        $pdfPath = Join-Path $destination $pdfName

        if (Test-Path $docxPath) {
            Write-Host "Converting $file -> $pdfName..."
            $doc = $word.Documents.Open($docxPath, $false, $true) # Open ReadOnly
            # wdExportFormatPDF = 17
            $doc.ExportAsFixedFormat($pdfPath, 17)
            $doc.Close([Microsoft.Office.Interop.Word.WdSaveOptions]::wdDoNotSaveChanges)
            Write-Host "✓ Generated $pdfName ($((Get-Item $pdfPath).Length) bytes)"
        }
    }
}
finally {
    $word.Quit([Microsoft.Office.Interop.Word.WdSaveOptions]::wdDoNotSaveChanges)
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
}

# Also export the 1-page A4 presentation handout from HTML using Edge/Chrome headless
$htmlReport = (Resolve-Path "ONE_PAGE_PRESENTATION_REPORT.html").Path
$handoutPdf = Join-Path $destination "AetherBoard_One_Page_Handout.pdf"
Write-Host "`nExporting AetherBoard_One_Page_Handout.pdf from HTML via Edge headless..."
$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (Test-Path $edgePath) {
    & $edgePath --headless --disable-gpu --run-all-compositor-stages-before-draw --print-to-pdf=$handoutPdf $htmlReport
    if (Test-Path $handoutPdf) {
        Write-Host "✓ Generated AetherBoard_One_Page_Handout.pdf ($((Get-Item $handoutPdf).Length) bytes)"
    }
}

Write-Host "`nListing all files in ${destination}:"
Get-ChildItem -Path $destination | Format-Table Name, Length, LastWriteTime
