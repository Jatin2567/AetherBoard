param(
    [string]$PdfPath = "C:\Users\JATIN\.gemini\antigravity\brain\633fafbc-568e-4f1a-ad91-8a069b2b025d\.user_uploaded\media_1796040731943_e77756ba.pdf",
    [string]$OutPath = "C:\Users\JATIN\Desktop\aetherboard\minor_project_extracted.txt"
)

$ErrorActionPreference = "Stop"

Write-Host "Opening PDF in Word COM: $PdfPath"
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0

try {
    $doc = $word.Documents.Open($PdfPath, $false, $true)
    Write-Host "Word successfully opened PDF."
    Write-Host "Paragraphs count:" $doc.Paragraphs.Count
    Write-Host "Pages count:" $doc.ComputeStatistics(2) # 2 = wdStatisticPages
    
    $txt = $doc.Content.Text
    Write-Host "Extracted text length:" $txt.Length
    [System.IO.File]::WriteAllText($OutPath, $txt, [System.Text.Encoding]::UTF8)
    Write-Host "Saved to: $OutPath"
    
    $saveOpt = [ref]0
    $doc.Close($saveOpt)
}
catch {
    Write-Error "Failed: $_"
}
finally {
    $quitOpt = [ref]0
    $word.Quit($quitOpt)
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
}
