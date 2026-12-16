$dir = "C:\Users\JATIN\Desktop\Major_Project"
$docs = @(
    "AetherBoard_Title_Approval_Form.docx",
    "AetherBoard_Project_Synopsis.docx",
    "AetherBoard_Major_Project_Report.docx",
    "AetherBoard_Synopsis_Report.docx"
)

Write-Host "Starting Microsoft Word COM export..."
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0

$saveOpt = [ref]0

try {
    foreach ($name in $docs) {
        $docxPath = Join-Path $dir $name
        $pdfPath = Join-Path $dir ([System.IO.Path]::ChangeExtension($name, ".pdf"))
        
        Write-Host "Opening: $name..."
        $doc = $word.Documents.Open($docxPath, $false, $true)
        
        Write-Host "Exporting to PDF: $pdfPath..."
        $doc.ExportAsFixedFormat($pdfPath, 17) # 17 = wdExportFormatPDF
        
        $doc.Close($saveOpt)
        Write-Host "✓ Successfully created: $(Split-Path $pdfPath -Leaf) ($((Get-Item $pdfPath).Length) bytes)"
    }
}
catch {
    Write-Error "Error during Word export: $_"
}
finally {
    $word.Quit($saveOpt)
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
}

# Also export the 1-Page A4 Handout PDF via Chrome/Edge headless
$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (!(Test-Path $chromePath)) {
    $chromePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
}

$htmlFile = (Resolve-Path "ONE_PAGE_PRESENTATION_REPORT.html").Path
$handoutPdf = Join-Path $dir "AetherBoard_One_Page_Handout.pdf"

Write-Host "`nExporting AetherBoard_One_Page_Handout.pdf via headless browser..."
& $chromePath --headless --disable-gpu --run-all-compositor-stages-before-draw --print-to-pdf=$handoutPdf $htmlFile
if (Test-Path $handoutPdf) {
    Write-Host "✓ Successfully created: AetherBoard_One_Page_Handout.pdf ($((Get-Item $handoutPdf).Length) bytes)"
}

Write-Host "`nAll files in ${dir}:"
Get-ChildItem -Path $dir | Format-Table Name, Length, LastWriteTime
