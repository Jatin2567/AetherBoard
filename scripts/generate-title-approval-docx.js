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
  ShadingType,
  ImageRun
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
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 20, after: 40 },
      children: [
        new ImageRun({
          data: fs.readFileSync(path.resolve('assets/iilm_university_logo.png')),
          transformation: {
            width: 165,
            height: 55
          }
        })
      ]
    }),
    p('School of Computer Science & Engineering', {
      bold: true,
      size: 26,
      align: AlignmentType.CENTER,
      spaceBefore: 0,
      spaceAfter: 40,
      color: PRIMARY_COLOR
    }),
    p('Project Title Approval Form (2026-27)', {
      bold: true,
      size: 24,
      align: AlignmentType.CENTER,
      spaceBefore: 20,
      spaceAfter: 80,
      color: PRIMARY_COLOR
    })
  );

  // Major / Minor Checkbox indicators
  children.push(
    pRuns([
      { text: 'Major   ', bold: true, size: 22, color: PRIMARY_COLOR },
      { text: '[ ✓ ]            ', bold: true, size: 22 },
      { text: 'Minor   ', bold: true, size: 22, color: PRIMARY_COLOR },
      { text: '[   ]', bold: false, size: 22 }
    ], { spaceBefore: 20, spaceAfter: 80 }),

    p('Project Title:', { bold: true, size: 22, color: PRIMARY_COLOR, spaceBefore: 40, spaceAfter: 20 }),
    p('DESIGN AND IMPLEMENTATION OF A REAL-TIME MULTI-USER COLLABORATIVE WHITEBOARD SYSTEM WITH CONCURRENT STATE SYNCHRONIZATION', {
      bold: true,
      size: 22,
      color: PRIMARY_COLOR,
      spaceBefore: 20,
      spaceAfter: 100
    }),

    // Horizontal divider
    new Paragraph({
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000' } },
      spacing: { before: 20, after: 80 }
    }),

    p('Project Objective:', { bold: true, size: 22, color: PRIMARY_COLOR, spaceBefore: 60, spaceAfter: 40 })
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
        spacing: { before: 20, after: 20, line: 230 },
        indent: { left: 360, hanging: 260 },
        children: [
          new TextRun({ text: `${idx + 1}.  `, font: FONT_FAMILY, size: 21, bold: true, color: PRIMARY_COLOR }),
          new TextRun({ text: obj, font: FONT_FAMILY, size: 21, color: TEXT_COLOR })
        ]
      })
    );
  });

  const teamMembers = [
    { sr: '1', name: 'Jatin Aggarwal', spec: 'AI/ML & 7', urn: '2361086', role: 'Jatin Aggarwal' },
    { sr: '2', name: 'Priyanshi Singh', spec: 'AI/ML & 7', urn: '2361217', role: 'Priyanshi Singh' },
    { sr: '3', name: 'Deepshika Lohar', spec: 'AI/ML & 7', urn: '2361204', role: 'Deepshika Lohar' },
    { sr: '4', name: 'Manasvi Yadav', spec: 'AI/ML & 7', urn: '2361139', role: 'Manasvi Yadav' }
  ];

  // Team Member(s) Section
  children.push(
    p('Team Member(s):', { bold: true, size: 22, color: PRIMARY_COLOR, spaceBefore: 80, spaceAfter: 40 }),

    new Table({
      width: { size: 9360, type: WidthType.DXA },
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            new TableCell({
              width: { size: 1200, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 45, bottom: 45, left: 100, right: 100 },
              children: [p('Sr. No.', { bold: true, size: 20, align: AlignmentType.CENTER, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 3400, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 45, bottom: 45, left: 100, right: 100 },
              children: [p('Name of the Student', { bold: true, size: 20, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 2600, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 45, bottom: 45, left: 100, right: 100 },
              children: [p('Specialization & Semester', { bold: true, size: 20, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 2160, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 45, bottom: 45, left: 100, right: 100 },
              children: [p('URN', { bold: true, size: 20, spaceBefore: 10, spaceAfter: 10 })]
            })
          ]
        }),
        ...teamMembers.map(m => new TableRow({
          children: [
            new TableCell({
              width: { size: 1200, type: WidthType.DXA },
              margins: { top: 40, bottom: 40, left: 100, right: 100 },
              children: [p(m.sr, { size: 20, align: AlignmentType.CENTER, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 3400, type: WidthType.DXA },
              margins: { top: 40, bottom: 40, left: 100, right: 100 },
              children: [p(m.name, { bold: true, size: 20, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 2600, type: WidthType.DXA },
              margins: { top: 40, bottom: 40, left: 100, right: 100 },
              children: [p(m.spec, { size: 20, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 2160, type: WidthType.DXA },
              margins: { top: 40, bottom: 40, left: 100, right: 100 },
              children: [p(m.urn, { bold: true, size: 20, spaceBefore: 10, spaceAfter: 10 })]
            })
          ]
        }))
      ]
    })
  );

  // Role of Each Student Section
  children.push(
    p('Role of Each Student:', { bold: true, size: 22, color: PRIMARY_COLOR, spaceBefore: 80, spaceAfter: 40 }),

    new Table({
      width: { size: 9360, type: WidthType.DXA },
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            new TableCell({
              width: { size: 1200, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 45, bottom: 45, left: 100, right: 100 },
              children: [p('Sr. No.', { bold: true, size: 20, align: AlignmentType.CENTER, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 5500, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 45, bottom: 45, left: 100, right: 100 },
              children: [p('Role of the Student', { bold: true, size: 20, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 2660, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
              margins: { top: 45, bottom: 45, left: 100, right: 100 },
              children: [p('Sign of the student', { bold: true, size: 20, spaceBefore: 10, spaceAfter: 10 })]
            })
          ]
        }),
        ...teamMembers.map(m => new TableRow({
          children: [
            new TableCell({
              width: { size: 1200, type: WidthType.DXA },
              margins: { top: 40, bottom: 40, left: 100, right: 100 },
              children: [p(`${m.sr}.`, { size: 20, align: AlignmentType.CENTER, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 5500, type: WidthType.DXA },
              margins: { top: 40, bottom: 40, left: 100, right: 100 },
              children: [p(m.role, { bold: true, size: 19, spaceBefore: 10, spaceAfter: 10 })]
            }),
            new TableCell({
              width: { size: 2660, type: WidthType.DXA },
              margins: { top: 40, bottom: 40, left: 100, right: 100 },
              children: [p('', { size: 20, spaceBefore: 10, spaceAfter: 10 })]
            })
          ]
        }))
      ]
    })
  );

  // Approval Signatures Section
  children.push(
    p('Approved By', { bold: true, size: 22, align: AlignmentType.CENTER, spaceBefore: 140, spaceAfter: 120 }),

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
                p('Dr. Megha Rana', { bold: true, size: 22, color: PRIMARY_COLOR, spaceBefore: 10, spaceAfter: 10 }),
                p('(Project Guide)', { italic: true, size: 20, spaceBefore: 0, spaceAfter: 10 })
              ]
            }),
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              borders: {
                top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }
              },
              children: [
                p('Dr. Bhawna Mallick', { bold: true, size: 22, align: AlignmentType.RIGHT, color: PRIMARY_COLOR, spaceBefore: 10, spaceAfter: 10 }),
                p('(Dean SCSE)', { italic: true, size: 20, align: AlignmentType.RIGHT, spaceBefore: 0, spaceAfter: 10 })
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
            margin: { top: 650, bottom: 650, left: 1080, right: 1080 }
          }
        },
        children
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath = path.resolve('Major_Project_Title_Approval_Form.docx');
  fs.writeFileSync(outPath, buffer);
  console.log(`Saved Title Approval Form docx to: ${outPath} (${buffer.length} bytes)`);

  const targetOutPath = 'C:\\Users\\JATIN\\Desktop\\Major_Project\\Major_Project_Title_Approval_Form.docx';
  fs.writeFileSync(targetOutPath, buffer);
  console.log(`Saved Title Approval Form docx to: ${targetOutPath} (${buffer.length} bytes)`);
}

buildTitleApprovalDoc().catch(err => {
  console.error('Error generating title approval form:', err);
  process.exit(1);
});
