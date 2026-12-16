import { PDFParse } from 'pdf-parse';
import fs from 'fs';

async function run() {
  const pdfPath = 'C:/Users/JATIN/.gemini/antigravity/brain/633fafbc-568e-4f1a-ad91-8a069b2b025d/.user_uploaded/media_1796040731943_e77756ba.pdf';
  const parser = new PDFParse({ url: pdfPath });
  const res = await parser.getText();
  
  fs.writeFileSync('C:/Users/JATIN/Desktop/aetherboard/extracted_minor_report.txt', res.text, 'utf8');
  console.log('Total pages in pdf:', res.pages.length);
  
  res.pages.forEach((page, idx) => {
    const lines = page.text.trim().split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const firstLine = lines[0] || '';
    const secondLine = lines[1] || '';
    console.log(`Page ${idx + 1}: [${firstLine.slice(0, 50)}] | [${secondLine.slice(0, 50)}] (lines: ${lines.length}, chars: ${page.text.length})`);
  });
}

run().catch(console.error);
