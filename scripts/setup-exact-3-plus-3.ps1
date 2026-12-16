$dir = "C:\Users\JATIN\Desktop\Major_Project"

# 1. Clean out the destination directory completely
Get-ChildItem -Path $dir | Remove-Item -Recurse -Force

# 2. Define the exact 3 required documents
$doc1 = "Major_Project_Title_Approval_Form.docx"
$doc2 = "Major_Project_Synopsis.docx"
$doc3 = "Major_Project_Report.docx"

$sourceDir = "C:\Users\JATIN\Desktop\aetherboard"

Copy-Item (Join-Path $sourceDir $doc1) (Join-Path $dir $doc1) -Force
Copy-Item (Join-Path $sourceDir $doc2) (Join-Path $dir $doc2) -Force
Copy-Item (Join-Path $sourceDir $doc3) (Join-Path $dir $doc3) -Force

Write-Host "Copied 3 DOCX files to $dir."

# 3. Convert all 3 DOCX to PDF using Word COM
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
$saveOpt = [ref]0

$docsToConvert = @($doc1, $doc2, $doc3)

try {
    foreach ($docName in $docsToConvert) {
        $docxPath = Join-Path $dir $docName
        $pdfPath = Join-Path $dir ([System.IO.Path]::ChangeExtension($docName, ".pdf"))
        
        Write-Host "Opening: $docName..."
        $doc = $word.Documents.Open($docxPath, $false, $true)
        
        Write-Host "Exporting to PDF: $pdfPath..."
        $doc.ExportAsFixedFormat($pdfPath, 17) # wdExportFormatPDF = 17
        
        $doc.Close($saveOpt)
        Write-Host "✓ Generated: $(Split-Path $pdfPath -Leaf) ($((Get-Item $pdfPath).Length) bytes)"
    }
}
finally {
    $word.Quit($saveOpt)
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
}

Write-Host "`nFinal verification of C:\Users\JATIN\Desktop\Major_Project:"
Get-ChildItem -Path $dir | Select-Object Name, Length, LastWriteTime | Format-Table -AutoSize
