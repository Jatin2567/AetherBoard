import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  WidthType,
  BorderStyle,
  PageBreak,
  Footer,
  Header,
  PageNumber,
  ShadingType
} from 'docx';
import fs from 'fs';
import path from 'path';

const FONT_FAMILY = 'Times New Roman';
const PRIMARY_COLOR = '0F172A'; // Deep Navy
const ACCENT_COLOR = '0284C7';  // Blue
const TEXT_COLOR = '1E293B';    // Slate 800

function p(text, options = {}) {
  const {
    bold = false,
    italic = false,
    size = 24, // 12pt (docx uses half-points)
    color = TEXT_COLOR,
    align = AlignmentType.LEFT,
    spaceBefore = 60,
    spaceAfter = 60,
    lineSpacing = 260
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
    spaceBefore = 60,
    spaceAfter = 60,
    lineSpacing = 260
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

function heading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [
      new TextRun({ text, font: FONT_FAMILY, size: 36, bold: true, color: PRIMARY_COLOR })
    ]
  });
}

function heading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.LEFT,
    spacing: { before: 160, after: 80 },
    children: [
      new TextRun({ text, font: FONT_FAMILY, size: 28, bold: true, color: PRIMARY_COLOR })
    ]
  });
}

function heading3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    alignment: AlignmentType.LEFT,
    spacing: { before: 120, after: 60 },
    children: [
      new TextRun({ text, font: FONT_FAMILY, size: 26, bold: true, color: ACCENT_COLOR })
    ]
  });
}

function bullet(boldPrefix, text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 30, after: 30, line: 240 },
    children: [
      new TextRun({
        text: boldPrefix ? `${boldPrefix}: ` : '',
        font: FONT_FAMILY,
        size: 24,
        bold: true,
        color: PRIMARY_COLOR
      }),
      new TextRun({ text, font: FONT_FAMILY, size: 24, color: TEXT_COLOR })
    ]
  });
}

function codeBlock(lines, fontSize = 15.5) {
  const children = [];
  for (let i = 0; i < lines.length; i++) {
    children.push(new TextRun({
      text: lines[i],
      font: 'Consolas',
      size: fontSize,
      color: '0F172A',
      break: i > 0 ? 1 : 0
    }));
  }

  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 30, after: 30, line: 190 },
    shading: { type: ShadingType.CLEAR, fill: 'F8FAFC' },
    border: {
      left: { style: BorderStyle.SINGLE, size: 16, color: ACCENT_COLOR },
      top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
      right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' }
    },
    indent: { left: 160, right: 160 },
    children
  });
}

function figCaption(text) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 30, after: 60 },
    children: [
      new TextRun({ text, font: FONT_FAMILY, size: 21, bold: true, color: '000000' })
    ]
  });
}

function makeTOC(rows) {
  const totalWidth = 9360;
  const colWidths = [7860, 1500];

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: colWidths[0], type: WidthType.DXA },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
        margins: { top: 50, bottom: 50, left: 60, right: 60 },
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [new TextRun({ text: 'Chapter', font: FONT_FAMILY, size: 24, bold: true, color: '000000' })]
          })
        ]
      }),
      new TableCell({
        width: { size: colWidths[1], type: WidthType.DXA },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
        margins: { top: 50, bottom: 50, left: 60, right: 60 },
        children: [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: 'Page No.', font: FONT_FAMILY, size: 24, bold: true, color: '000000' })]
          })
        ]
      })
    ]
  });

  const tableRows = [headerRow];

  rows.forEach(([title, page]) => {
    const isChapter = !title.startsWith(' ');
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: colWidths[0], type: WidthType.DXA },
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
            margins: { top: isChapter ? 50 : 20, bottom: isChapter ? 35 : 20, left: 60, right: 60 },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [
                  new TextRun({
                    text: title,
                    font: FONT_FAMILY,
                    size: 22,
                    bold: isChapter,
                    color: '000000'
                  })
                ]
              })
            ]
          }),
          new TableCell({
            width: { size: colWidths[1], type: WidthType.DXA },
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
            margins: { top: isChapter ? 50 : 20, bottom: isChapter ? 35 : 20, left: 60, right: 60 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: page,
                    font: FONT_FAMILY,
                    size: 22,
                    bold: isChapter,
                    color: '000000'
                  })
                ]
              })
            ]
          })
        ]
      })
    );
  });

  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    rows: tableRows
  });
}

function makeTable(headers, rows, colWidths = []) {
  const totalWidth = 9360;
  const defaultWidth = Math.floor(totalWidth / headers.length);
  const widths = colWidths.length === headers.length ? colWidths : headers.map(() => defaultWidth);

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) => new TableCell({
      width: { size: widths[i], type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, fill: '0F172A' },
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      children: [
        new Paragraph({
          alignment: AlignmentType.LEFT,
          children: [
            new TextRun({ text: h, font: FONT_FAMILY, size: 21, bold: true, color: 'FFFFFF' })
          ]
        })
      ]
    }))
  });

  const tableRows = [headerRow];

  rows.forEach((row, rowIdx) => {
    const isEven = rowIdx % 2 === 0;
    tableRows.push(
      new TableRow({
        children: row.map((cellText, i) => new TableCell({
          width: { size: widths[i], type: WidthType.DXA },
          shading: { type: ShadingType.CLEAR, fill: isEven ? 'F8FAFC' : 'FFFFFF' },
          margins: { top: 50, bottom: 50, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [
                new TextRun({ text: cellText, font: FONT_FAMILY, size: 20, color: TEXT_COLOR })
              ]
            })
          ]
        }))
      })
    );
  });

  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    rows: tableRows
  });
}

export {
  p,
  pRuns,
  heading1,
  heading2,
  heading3,
  bullet,
  codeBlock,
  figCaption,
  makeTOC,
  makeTable,
  FONT_FAMILY,
  PRIMARY_COLOR,
  ACCENT_COLOR,
  TEXT_COLOR
};
