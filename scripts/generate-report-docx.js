import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Header,
  Footer,
  PageNumber,
  PageBreak,
  AlignmentType
} from 'docx';
import fs from 'fs';
import path from 'path';

import { getPart1Pages } from './report-part1.js';
import { getPart2Pages } from './report-part2.js';
import { getPart3Pages } from './report-part3.js';

async function buildDocument() {
  console.log('Building 43-page Major Project Report adhering to standard formatting...');

  const part1 = getPart1Pages(); // Pages 1 to 12
  const part2 = getPart2Pages(); // Pages 13 to 26
  const part3 = getPart3Pages(); // Pages 27 to 43

  const allPages = [...part1, ...part2, ...part3];
  console.log(`Total assembled page blocks: ${allPages.length}`);

  const children = [];

  for (let i = 0; i < allPages.length; i++) {
    const pageContent = allPages[i];
    children.push(...pageContent);

    if (i < allPages.length - 1) {
      children.push(
        new Paragraph({
          children: [new PageBreak()]
        })
      );
    }
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: 'Times New Roman',
            size: 24, // 12pt
            color: '1E293B'
          }
        }
      }
    },
    sections: [
      {
        properties: {
          titlePage: true,
          page: {
            margin: {
              top: 1080,    // 0.75 in
              bottom: 1080, // 0.75 in
              left: 1080,   // 0.75 in
              right: 1080   // 0.75 in
            }
          }
        },
        headers: {
          first: new Header({ children: [] }),
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 0, after: 100 },
                children: [
                  new TextRun({
                    text: 'AetherBoard: Real-Time Collaborative Whiteboard System',
                    font: 'Times New Roman',
                    size: 18,
                    italic: true,
                    color: '64748B'
                  })
                ]
              })
            ]
          })
        },
        footers: {
          first: new Footer({ children: [] }),
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 100, after: 0 },
                children: [
                  new TextRun({
                    text: 'Page ',
                    font: 'Times New Roman',
                    size: 18,
                    color: '64748B'
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: 'Times New Roman',
                    size: 18,
                    bold: true,
                    color: '64748B'
                  })
                ]
              })
            ]
          })
        },
        children
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const localOutPath = path.resolve('Major_Project_Report.docx');
  const targetDir = 'C:\\Users\\JATIN\\Desktop\\Major_Project';
  const targetOutPath = path.join(targetDir, 'Major_Project_Report.docx');

  fs.writeFileSync(localOutPath, buffer);
  console.log(`✓ Successfully generated Word document: ${localOutPath} (${buffer.length} bytes)`);

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  fs.writeFileSync(targetOutPath, buffer);
  console.log(`✓ Copied to target folder: ${targetOutPath} (${buffer.length} bytes)`);
}

buildDocument().catch(err => {
  console.error('Error generating document:', err);
  process.exit(1);
});
