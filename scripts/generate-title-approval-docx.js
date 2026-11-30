import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  AlignmentType,
  WidthType,
  BorderStyle,
  ShadingType
} from 'docx';
import fs from 'fs';
import path from 'path';

const FONT_FAMILY = 'Times New Roman';
const PRIMARY_COLOR = '0F172A';
const TEXT_COLOR = '1E293B';

function p(text, options = {}) {
  const {
    bold = false,
    italic = false,
    size = 24, // 12pt
    color = TEXT_COLOR,
    align = AlignmentType.LEFT,
    spaceBefore = 80,
    spaceAfter = 80,
    lineSpacing = 276
  } = options;

  return new Paragraph({
    alignment: align,
    spacing: { before: spaceBefore, after: spaceAfter, line: lineSpacing },
    children: [
      new TextRun({ text, font: FONT_FAMILY, size, bold, italic, color })
    ]
  });
}

function pRuns(runs, options = {}) {
  const {
    align = AlignmentType.LEFT,
    spaceBefore = 80,
    spaceAfter = 80,
    lineSpacing = 276
  } = options;

  return new Paragraph({
    alignment: align,
    spacing: { before: spaceBefore, after: spaceAfter, line: lineSpacing },
    children: runs.map(r => new TextRun({
      text: r.text,
      font: FONT_FAMILY,
      size: r.size || 24,
      bold: !!r.bold,
      italic: !!r.italic,
      color: r.color || TEXT_COLOR
    }))
  });
}

async function buildTitleApprovalDoc() {
  const children = [];

  // Header Title & University
  children.push(
    p('IILM UNIVERSITY', {
      bold: true,
      size: 36,
      align: AlignmentType.CENTER,
      spaceBefore: 100,
      spaceAfter: 60,
      color: '881337'
    }),
    p('School of Computer Science & Engineering', {
      bold: true,
      size: 28,
      align: AlignmentType.CENTER,
      spaceBefore: 0,
      spaceAfter: 120,
      color: PRIMARY_COLOR
    }),
    p('Project Title Approval Form (2026-27)', {
      bold: true,
      size: 26,
      align: AlignmentType.CENTER,
      spaceBefore: 60,
      spaceAfter: 200,
      color: PRIMARY_COLOR
    })
  );

  // Major / Minor Checkbox indicators
  children.push(
    pRuns([
      { text: 'Major   ', bold: true, size: 24, color: PRIMARY_COLOR },
      { text: '[ ✓ ]            ', bold: true, size: 24 },
      { text: 'Minor   ', bold: true, size: 24, color: PRIMARY_COLOR },
      { text: '[   ]', bold: false, size: 24 }
    ], { spaceBefore: 60, spaceAfter: 180 }),

    p('Project Title:', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 120, spaceAfter: 60 }),
    p('DESIGN AND IMPLEMENTATION OF A REAL-TIME MULTI-USER COLLABORATIVE WHITEBOARD SYSTEM WITH CONCURRENT STATE SYNCHRONIZATION', {
      bold: true,
      size: 24,
      color: PRIMARY_COLOR,
      spaceBefore: 60,
      spaceAfter: 240
    }),

    // Horizontal divider
    new Paragraph({
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000' } },
      spacing: { before: 60, after: 180 }
    }),

    p('Project Objective:', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 140, spaceAfter: 100 })
  );

  const objectives = [
    'To develop a tentative low-latency, bidirectional real-time communication pipeline using WebSockets for instantaneous drawing and multi-user cursor synchronization.',
    'To implement a tentative responsive, hardware-accelerated 2D canvas rendering engine supporting rich graphical primitives (freehand sketching, geometric shapes, sticky notes, and text elements).',
    'To design a tentative structured state management and conflict resolution mechanism to handle concurrent user inputs, undo/redo operations, and room-based collaboration.',
    'To establish a tentative persistent storage and session management layer for saving, exporting (PNG/PDF/SVG), and restoring whiteboard states reliably across sessions.'
  ];

  objectives.forEach((obj, idx) => {
    children.push(
      new Paragraph({
        spacing: { before: 60, after: 60, line: 260 },
        indent: { left: 400, hanging: 300 },
        children: [
          new TextRun({ text: `${idx + 1}.  `, font: FONT_FAMILY, size: 22, bold: true, color: PRIMARY_COLOR }),
          new TextRun({ text: obj, font: FONT_FAMILY, size: 22, color: TEXT_COLOR })
        ]
      })
    );
  });

  // Team Member(s) Section
  children.push(
    p('Team Member(s):', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 200, spaceAfter: 100 }),

    new Table({
      width: { size: 9360, type: WidthType.DXA },
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            new TableCell({
              width: { size: 1200, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('Sr. No.', { bold: true, size: 22, align: AlignmentType.CENTER })]
            }),
            new TableCell({
              width: { size: 3400, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('Name of the Student', { bold: true, size: 22 })]
            }),
            new TableCell({
              width: { size: 2600, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('Specialization & Semester', { bold: true, size: 22 })]
            }),
            new TableCell({
              width: { size: 2160, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('URN', { bold: true, size: 22 })]
            })
          ]
        }),
        new TableRow({
          children: [
            new TableCell({
              width: { size: 1200, type: WidthType.DXA },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('1', { size: 22, align: AlignmentType.CENTER })]
            }),
            new TableCell({
              width: { size: 3400, type: WidthType.DXA },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('Jatin Aggarwal', { bold: true, size: 22 })]
            }),
            new TableCell({
              width: { size: 2600, type: WidthType.DXA },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('AI/ML & 7', { size: 22 })]
            }),
            new TableCell({
              width: { size: 2160, type: WidthType.DXA },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('2361086', { bold: true, size: 22 })]
            })
          ]
        })
      ]
    })
  );

  // Role of Each Student Section
  children.push(
    p('Role of Each Student:', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 200, spaceAfter: 100 }),

    new Table({
      width: { size: 9360, type: WidthType.DXA },
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            new TableCell({
              width: { size: 1200, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('Sr. No.', { bold: true, size: 22, align: AlignmentType.CENTER })]
            }),
            new TableCell({
              width: { size: 5500, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('Role of the Student', { bold: true, size: 22 })]
            }),
            new TableCell({
              width: { size: 2660, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 100, bottom: 100, left: 120, right: 120 },
              children: [p('Sign of the student', { bold: true, size: 22 })]
            })
          ]
        }),
        new TableRow({
          children: [
            new TableCell({
              width: { size: 1200, type: WidthType.DXA },
              margins: { top: 120, bottom: 120, left: 120, right: 120 },
              children: [p('1.', { size: 22, align: AlignmentType.CENTER })]
            }),
            new TableCell({
              width: { size: 5500, type: WidthType.DXA },
              margins: { top: 120, bottom: 120, left: 120, right: 120 },
              children: [p('Jatin Aggarwal (System Architecture, Concurrency Engine, Canvas & WebSocket Gateway Implementation)', { bold: true, size: 22 })]
            }),
            new TableCell({
              width: { size: 2660, type: WidthType.DXA },
              margins: { top: 120, bottom: 120, left: 120, right: 120 },
              children: [p('', { size: 22 })]
            })
          ]
        })
      ]
    })
  );

  // Approval Signatures Section
  children.push(
    p('Approved By', { bold: true, size: 24, align: AlignmentType.CENTER, spaceBefore: 400, spaceAfter: 300 }),

    new Table({
      width: { size: 9360, type: WidthType.DXA },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              borders: {
                top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }
              },
              children: [
                p('Dr. Megha Rana', { bold: true, size: 24, color: PRIMARY_COLOR }),
                p('(Project Guide)', { italic: true, size: 22 })
              ]
            }),
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              borders: {
                top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }
              },
              children: [
                p('Dr. Bhawna Mallick', { bold: true, size: 24, align: AlignmentType.RIGHT, color: PRIMARY_COLOR }),
                p('(Dean SCSE)', { italic: true, size: 22, align: AlignmentType.RIGHT })
              ]
            })
          ]
        })
      ]
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 }
          }
        },
        children
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath = path.resolve('AetherBoard_Title_Approval_Form.docx');
  fs.writeFileSync(outPath, buffer);
  console.log(`Saved Title Approval Form docx to: ${outPath} (${buffer.length} bytes)`);
}

buildTitleApprovalDoc().catch(err => {
  console.error('Error generating title approval form:', err);
  process.exit(1);
});
