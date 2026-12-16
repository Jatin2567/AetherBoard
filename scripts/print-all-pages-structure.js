import fs from 'fs';

const raw = fs.readFileSync('minor_report_by_page.txt', 'utf8');
const chunks = raw.split(/\n={40}\n/g);

for (let i = 0; i < chunks.length; i++) {
  const c = chunks[i].trim();
  if (c.startsWith('PAGE ')) {
    const pageNum = parseInt(c.split(' ')[1]);
    const nextChunk = chunks[i + 1] ? chunks[i + 1].trim() : '';
    const lines = nextChunk.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    console.log(`\n================= PAGE ${pageNum} =================`);
    lines.slice(0, 8).forEach(l => console.log('  ' + l));
  }
}
