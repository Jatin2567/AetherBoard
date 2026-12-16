import fs from 'fs';

const lines = fs.readFileSync('scripts/generate-report-docx.js', 'utf8').split('\n');
console.log('Total lines in scripts/generate-report-docx.js:', lines.length);

lines.forEach((line, idx) => {
  const trimmed = line.trim();
  if (trimmed.startsWith('// ===') || trimmed.includes('heading1(') || trimmed.includes('heading2(') || trimmed.includes('heading3(')) {
    console.log(`Line ${idx + 1}: ${trimmed}`);
  }
});
