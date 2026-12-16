import {
  p,
  pRuns,
  heading1,
  heading2,
  heading3,
  bullet,
  codeBlock,
  figCaption,
  makeTOC,
  PRIMARY_COLOR,
  ACCENT_COLOR,
  TEXT_COLOR
} from './report-format-base.js';
import { AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, Paragraph, ImageRun } from 'docx';
import fs from 'fs';
import path from 'path';

export function getPart1Pages() {
  const pages = [];

  // =========================================================================
  // PAGE 1: TITLE / COVER PAGE
  // =========================================================================
  pages.push([
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 80, after: 120 },
      children: [
        new ImageRun({
          data: fs.readFileSync(path.resolve('assets/iilm_university_logo.png')),
          transformation: {
            width: 175,
            height: 58.5
          }
        })
      ]
    }),
    p('PROJECT REPORT', { bold: true, size: 34, align: AlignmentType.CENTER, spaceBefore: 60, spaceAfter: 50 }),
    p('On', { italic: true, size: 24, align: AlignmentType.CENTER, spaceBefore: 0, spaceAfter: 100 }),

    p('“DESIGN AND IMPLEMENTATION OF A REAL-TIME MULTI-USER COLLABORATIVE WHITEBOARD SYSTEM WITH CONCURRENT STATE SYNCHRONIZATION”', {
      bold: true,
      size: 26,
      align: AlignmentType.CENTER,
      spaceBefore: 40,
      spaceAfter: 160,
      color: PRIMARY_COLOR
    }),

    p('Submitted in partial fulfillment of the requirement for the award of the degree of', {
      italic: true,
      size: 22,
      align: AlignmentType.CENTER,
      spaceBefore: 40,
      spaceAfter: 15
    }),
    p('BACHELOR OF TECHNOLOGY', { bold: true, size: 28, align: AlignmentType.CENTER, spaceBefore: 15, spaceAfter: 10 }),
    p('in', { italic: true, size: 22, align: AlignmentType.CENTER, spaceBefore: 0, spaceAfter: 10 }),
    p('COMPUTER SCIENCE & ENGINEERING', { bold: true, size: 26, align: AlignmentType.CENTER, spaceBefore: 10, spaceAfter: 180 }),

    new Table({
      width: { size: 9360, type: WidthType.DXA },
      borders: {
        top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
        left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
        insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE }
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 4380, type: WidthType.DXA },
              children: [
                p('Under the Guidance of:', { bold: true, italic: true, size: 22, spaceBefore: 20, spaceAfter: 20 }),
                p('Dr. Megha Rana', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 15, spaceAfter: 15 }),
                p('Designation: Assistant Professor', { size: 21, spaceBefore: 10, spaceAfter: 10 }),
                p('Department of CSE', { size: 21, spaceBefore: 10, spaceAfter: 10 })
              ]
            }),
            new TableCell({
              width: { size: 4980, type: WidthType.DXA },
              children: [
                p('Submitted by:', { bold: true, italic: true, size: 22, spaceBefore: 20, spaceAfter: 20 }),
                p('Jatin Aggarwal (URN: 2361086)', { bold: true, size: 21, color: PRIMARY_COLOR, spaceBefore: 10, spaceAfter: 10 }),
                p('Priyanshi Singh (URN: 2361217)', { bold: true, size: 21, color: PRIMARY_COLOR, spaceBefore: 10, spaceAfter: 10 }),
                p('Deepshika Lohar (URN: 2361204)', { bold: true, size: 21, color: PRIMARY_COLOR, spaceBefore: 10, spaceAfter: 10 }),
                p('Manasvi Yadav (URN: 2361139)', { bold: true, size: 21, color: PRIMARY_COLOR, spaceBefore: 10, spaceAfter: 10 }),
                p('Semester: 7', { size: 21, spaceBefore: 10, spaceAfter: 10 })
              ]
            })
          ]
        })
      ]
    }),

    p('BATCH 2023-2027', { bold: true, size: 24, align: AlignmentType.CENTER, spaceBefore: 180, spaceAfter: 20 }),
    p('SCHOOL OF COMPUTER SCIENCE & ENGINEERING', { bold: true, size: 26, align: AlignmentType.CENTER, spaceBefore: 15, spaceAfter: 15 }),
    p('IILM UNIVERSITY, GURUGRAM', { bold: true, size: 24, align: AlignmentType.CENTER, spaceBefore: 15, spaceAfter: 60 })
  ]);

  // =========================================================================
  // PAGE 2: CERTIFICATE
  // =========================================================================
  pages.push([
    p('CERTIFICATE', { bold: true, size: 36, align: AlignmentType.CENTER, spaceBefore: 200, spaceAfter: 250 }),

    p(
      'This is to certify that this project report entitled "DESIGN AND IMPLEMENTATION OF A REAL-TIME MULTI-USER COLLABORATIVE WHITEBOARD SYSTEM WITH CONCURRENT STATE SYNCHRONIZATION" submitted by JATIN AGGARWAL (URN: 2361086), PRIYANSHI SINGH (URN: 2361217), DEEPSHIKA LOHAR (URN: 2361204), and MANASVI YADAV (URN: 2361139), towards MAJOR PROJECT – I (UCS4001P1) in partial fulfillment of requirements for the award of the degree of Bachelor of Technology in Computer Science & Engineering under IILM UNIVERSITY, Gurugram, Haryana during the academic year 2026-27, is an authentic and bonafide record of work carried out under my guidance and supervision.',
      { size: 24, lineSpacing: 320, spaceBefore: 150, spaceAfter: 200, align: AlignmentType.JUSTIFY }
    ),

    p(
      'The matter embodied in this report has not been submitted in part or full to any other University or Institute for the award of any degree or diploma to the best of my knowledge and belief.',
      { size: 24, lineSpacing: 320, spaceBefore: 80, spaceAfter: 400, align: AlignmentType.JUSTIFY }
    ),

    new Table({
      width: { size: 9360, type: WidthType.DXA },
      borders: {
        top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
        left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
        insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE }
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              children: [
                p('_________________________', { bold: true, size: 22 }),
                p('Name of Project Guide: Dr. Megha Rana', { bold: true, size: 22 }),
                p('Designation: Assistant Professor', { size: 20 }),
                p('Department of Computer Science & Engineering', { size: 20 }),
                p('IILM University, Gurugram', { size: 20 })
              ]
            }),
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              children: [
                p('_________________________', { bold: true, size: 22, align: AlignmentType.RIGHT }),
                p('Dr. Bhawna Mallick', { bold: true, size: 22, align: AlignmentType.RIGHT }),
                p('Head of Department & Dean', { size: 20, align: AlignmentType.RIGHT }),
                p('School of Computer Science & Engineering', { size: 20, align: AlignmentType.RIGHT }),
                p('IILM University, Gurugram', { size: 20, align: AlignmentType.RIGHT })
              ]
            })
          ]
        })
      ]
    })
  ]);

  // =========================================================================
  // PAGE 3: CANDIDATE'S DECLARATION & ACKNOWLEDGEMENT
  // =========================================================================
  pages.push([
    p('CANDIDATES’ DECLARATION', { bold: true, size: 28, align: AlignmentType.CENTER, spaceBefore: 40, spaceAfter: 80 }),
    p(
      'We hereby declare that the work presented in this Major Project Report entitled "DESIGN AND IMPLEMENTATION OF A REAL-TIME MULTI-USER COLLABORATIVE WHITEBOARD SYSTEM WITH CONCURRENT STATE SYNCHRONIZATION" is an authentic record of our own research and development work carried out under the supervision of Dr. Megha Rana, Assistant Professor, Department of Computer Science & Engineering, IILM University, Gurugram.',
      { size: 22, lineSpacing: 250, spaceBefore: 30, spaceAfter: 50, align: AlignmentType.JUSTIFY }
    ),
    p(
      'We further declare that this report has not been submitted previously to this or any other institution for the award of any academic degree, diploma, or certificate. The technical designs, algorithmic implementations, and empirical benchmark evaluations represent original work conducted during the 7th semester of B.Tech CSE (AI & ML).',
      { size: 22, lineSpacing: 250, spaceBefore: 30, spaceAfter: 60, align: AlignmentType.JUSTIFY }
    ),
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      borders: {
        top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
        left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
        insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE }
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              children: [
                p('Jatin Aggarwal (URN: 2361086)', { bold: true, size: 20, spaceBefore: 15, spaceAfter: 15 })
              ]
            }),
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              children: [
                p('Priyanshi Singh (URN: 2361217)', { bold: true, size: 20, align: AlignmentType.RIGHT, spaceBefore: 15, spaceAfter: 15 })
              ]
            })
          ]
        }),
        new TableRow({
          children: [
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              children: [
                p('Deepshika Lohar (URN: 2361204)', { bold: true, size: 20, spaceBefore: 15, spaceAfter: 15 })
              ]
            }),
            new TableCell({
              width: { size: 4680, type: WidthType.DXA },
              children: [
                p('Manasvi Yadav (URN: 2361139)', { bold: true, size: 20, align: AlignmentType.RIGHT, spaceBefore: 15, spaceAfter: 15 })
              ]
            })
          ]
        })
      ]
    }),

    p('ACKNOWLEDGEMENT', { bold: true, size: 28, align: AlignmentType.CENTER, spaceBefore: 60, spaceAfter: 80 }),
    p(
      'We express our profound gratitude to our project guide, Dr. Megha Rana, Assistant Professor, Department of Computer Science & Engineering, for her invaluable guidance, patient mentoring, and intellectual encouragement throughout the development of AetherBoard.',
      { size: 22, lineSpacing: 250, spaceBefore: 25, spaceAfter: 40, align: AlignmentType.JUSTIFY }
    ),
    p(
      'We are equally grateful to Dr. Bhawna Mallick, Dean, School of Computer Science & Engineering, for providing high-performance laboratory computing infrastructure and academic facilities.',
      { size: 22, lineSpacing: 250, spaceBefore: 25, spaceAfter: 40, align: AlignmentType.JUSTIFY }
    ),
    p(
      'Finally, we extend our heartfelt thanks to our families, peers, and faculty members whose unwavering support made the successful realization of this engineering system possible.',
      { size: 22, lineSpacing: 250, spaceBefore: 25, spaceAfter: 30, align: AlignmentType.JUSTIFY }
    )
  ]);

  // =========================================================================
  // PAGE 4: TABLE OF CONTENTS (Part 1 - Chapters 1 to 5)
  // =========================================================================
  pages.push([
    p('TABLE OF CONTENTS', { bold: true, size: 32, align: AlignmentType.CENTER, spaceBefore: 60, spaceAfter: 120 }),
    makeTOC([
      ['1. Introduction', ''],
      ['   1.1. Problem Definition', '6'],
      ['   1.2. Proposed Solution', '9'],
      ['   1.3. Objectives', '11'],
      ['2. Technology Stack', ''],
      ['   2.1. Hardware Components', '13'],
      ['   2.2. Software Components', '16'],
      ['   2.3. Interfaces/ Platforms', '17'],
      ['3. Methodology and Implementation', ''],
      ['   3.1. System architecture', '19'],
      ['   3.2. Methodology', '23'],
      ['   3.3. Step by Step working process', '24'],
      ['   3.4. Concurrency Model', '25'],
      ['   3.5. Data Structures Used', '25'],
      ['   3.6. Implementation Highlights', '26'],
      ['   3.7. Performance Considerations', '26'],
      ['   3.8. Advantages of Methodology', '26'],
      ['   3.9. Limitations', '26'],
      ['4. Competitive Advantages', ''],
      ['   4.1. Existing approaches', '27'],
      ['   4.2. Limitation Summary', '28'],
      ['   4.3. Proposed System Improvements', '29'],
      ['   4.4. Technical Comparison', '30'],
      ['   4.5. Conclusion', '30'],
      ['5. Application Areas and Use Cases', ''],
      ['   5.1. Distributed System Design & Architecture Review', '31'],
      ['   5.2. Classroom Education & Rural EdTech', '31'],
      ['   5.3. Low-Bandwidth & Offline LAN Environments', '31'],
      ['   5.4. Interactive Technical Interviews & Pair Coding', '32'],
      ['   5.5. Rapid Wireframing & Agile Brainstorming', '32'],
      ['   5.6. Real-Time Academic Research & Seminars', '32'],
      ['   5.7. Emergency & Severed Network Deployments', '33'],
      ['   5.8. Summary', '33']
    ])
  ]);

  // =========================================================================
  // PAGE 5: TABLE OF CONTENTS (Part 2 - Chapters 6 to 9 & Complete Figures)
  // =========================================================================
  pages.push([
    p('TABLE OF CONTENTS (Continued)', { bold: true, size: 32, align: AlignmentType.CENTER, spaceBefore: 40, spaceAfter: 80 }),
    makeTOC([
      ['6. Results and Analysis', ''],
      ['   6.1. Results', '34'],
      ['   6.2. Analysis', '35'],
      ['   6.3. Final Interpretation', '38'],
      ['7. Conclusion and Future Scope', ''],
      ['   7.1. Project Summary', '39'],
      ['   7.2. Future Enhancements', '40'],
      ['   7.3. Final Outlook', '40'],
      ['8. References', '41'],
      ['9. Appendix', ''],
      ['   9.1. WebSocket Event Synchronization Log', '42'],
      ['   9.2. Concurrency Arbitration & Recovery Log', '42'],
      ['   9.3. GitHub Repo Link', '43']
    ]),

    p('LIST OF FIGURES & TABLES', { bold: true, size: 22, spaceBefore: 80, spaceAfter: 40, color: PRIMARY_COLOR }),
    pRuns([
      { text: 'Fig 1: ', bold: true }, { text: 'System Architecture (P. 10) | ' },
      { text: 'Fig 2: ', bold: true }, { text: 'Block Diagram (P. 10) | ' },
      { text: 'Fig 3: ', bold: true }, { text: 'REST & WS Architecture (P. 17)\n' },
      { text: 'Fig 4: ', bold: true }, { text: 'Overall Architecture (P. 19) | ' },
      { text: 'Fig 5: ', bold: true }, { text: 'Flow Diagram (P. 20) | ' },
      { text: 'Fig 6: ', bold: true }, { text: 'Dual-Buffer Canvas Subsystem (P. 21)\n' },
      { text: 'Fig 7: ', bold: true }, { text: 'Internal Node Architecture (P. 21) | ' },
      { text: 'Fig 8: ', bold: true }, { text: 'Design Pattern (P. 22) | ' },
      { text: 'Fig 9: ', bold: true }, { text: 'Data Flow Diagram (P. 22)\n' },
      { text: 'Fig 10: ', bold: true }, { text: 'Coordinate Streaming Flow (P. 23) | ' },
      { text: 'Fig 11: ', bold: true }, { text: 'Active Multi-User Canvas Session (P. 42)\n' },
      { text: 'Fig 12: ', bold: true }, { text: 'Dual-Client Telemetry Log (P. 42) | ' },
      { text: 'Fig 13: ', bold: true }, { text: 'Room Join & State Sync Log (P. 42)\n' },
      { text: 'Fig 14: ', bold: true }, { text: 'Offline Queue Flush Log (P. 43) | ' },
      { text: 'Fig 15: ', bold: true }, { text: 'Deterministic Conflict Resolution Log (P. 43)\n' },
      { text: 'Table 1-7: ', bold: true }, { text: 'Component Roles (P. 20), Data Structures (P. 26), Technical Comparison (P. 30), Deployment Matrix (P. 33), Latency (P. 35), Compression (P. 36), FPS Stability (P. 37).' }
    ], { size: 19, lineSpacing: 220 })
  ]);

  // =========================================================================
  // PAGE 6: CHAPTER 1: INTRODUCTION & 1.1 PROBLEM DEFINITION (Part 1)
  // =========================================================================
  pages.push([
    heading1('Chapter 1'),
    heading1('INTRODUCTION'),

    p(
      'In the contemporary landscape of distributed software engineering, computer science education, and agile technical workflows, interactive visual collaboration platforms serve as mission-critical infrastructure for spatial ideation, systems design, and conceptual communication. Whether conducting distributed systems architecture reviews, coordinating user-interface wireframing, or conducting university classroom lectures, digital whiteboards provide an unbounded two-dimensional canvas for synchronous human synthesis. The transition toward hybrid engineering environments has dramatically accelerated the necessity for multi-tenant graphical environments where participants can co-create, manipulate spatial primitives, and exchange visual mental models without perceptual latency.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 60 }
    ),

    p(
      'Historically, visual collaboration was confined to physical classroom chalkboards or localized desktop drawing applications. While desktop computer-aided design (CAD) and vector drawing suites offered precise rendering, they were fundamentally single-user systems. The emergence of web-native collaborative groupware attempted to bridge this gap; however, existing commercial whiteboard platforms suffer from substantial technical limitations, including closed vendor lock-in, excessive cloud bundle footprints, prohibitive enterprise licensing models ($8–$16/user/month), and severe performance degradation under high-concurrency vector event streaming.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 60 }
    ),

    heading2('1.1 Problem Definition'),
    p(
      'Developing an interactive, multi-tenant synchronous canvas over public or constrained networks imposes foundational distributed computing challenges that cannot be addressed using conventional stateless HTTP architectures. Human motor-visual perception requires interactive feedback within 100 milliseconds; beyond this threshold, users experience noticeable cognitive dissonance, making digital sketching feel unnatural and disjointed. Achieving sub-50ms glass-to-glass latency across heterogeneous networks while maintaining deterministic state convergence across all participants represents a complex distributed systems problem.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    p(
      'According to distributed systems theory, maintaining real-time consistency across distributed nodes under network partitions requires deliberate synchronization trade-offs. Existing commercial tools prioritize heavy cloud centralization, which introduces severe propagation latency and renders the entire system vulnerable to total operational failure whenever local internet connectivity drops.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 40 }
    )
  ]);

  // =========================================================================
  // PAGE 7: 1.1 PROBLEM DEFINITION (Part 2 - Key Issues 1 & 2)
  // =========================================================================
  pages.push([
    heading3('Key Issues in Existing Systems'),
    p(
      'A thorough analysis of contemporary whiteboard architectures reveals five foundational technical problems that impede accessibility, performance, and reliability in real-world educational and engineering environments:',
      { align: AlignmentType.JUSTIFY, spaceAfter: 60 }
    ),

    bullet(
      '1. Single-Leader Cloud Bottleneck and Monetization Barriers',
      'Commercial enterprise platforms such as Miro, Mural, and Lucidchart rely strictly on centralized, cloud-hosted architectures. Every stroke, shape manipulation, and cursor coordinate is funneled through remote cloud servers located thousands of miles away before being echoed back to local collaborators. While this simplifies central user administration, it introduces significant round-trip propagation delays (often exceeding 120–250 ms), making fluid sketching and synchronous whiteboard brainstorming feel sluggish.'
    ),
    p(
      'Furthermore, commercial SaaS providers enforce steep recurring subscription tiers ($8 to $16 per active user per month, equating to $96–$192 per user annually). For academic institutions, university classrooms, and student engineering teams, these licensing fees represent an insurmountable financial barrier. When institutional licenses expire or budgets are restricted, students and faculty are completely locked out of visual collaboration workspaces.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 30, spaceAfter: 60 }
    ),

    bullet(
      '2. The October 2024 Google Jamboard Sunset',
      'For nearly a decade, Google Jamboard served as the primary free visual whiteboard for educational institutions globally, deeply integrated with Google Classroom and Workspace. However, on October 1, 2024, Google permanently decommissioned Google Jamboard, disabling its web application, deleting cloud-saved Jam files, and rendering millions of interactive hardware boards obsolete.'
    ),
    p(
      'This sudden, permanent sunset left over 150 million Indian students and educators across more than 800,000 schools and engineering colleges without a viable, lightweight, zero-cost collaborative canvas. Educational institutions were abruptly forced to seek commercial alternatives that their budgets could not sustain, creating an acute digital divide in technical classrooms.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 30, spaceAfter: 40 }
    )
  ]);

  // =========================================================================
  // PAGE 8: 1.1 PROBLEM DEFINITION (Part 3 - Key Issues 3, 4, 5 & 6)
  // =========================================================================
  pages.push([
    bullet(
      '3. Browser Rendering Degradation on Constrained Devices',
      'Traditional Document Object Model (DOM) canvases and unoptimized SVG implementations fail catastrophically when rendering high-density visual content. While SVG facilitates simple CSS styling, creating thousands of DOM elements during continuous sketching causes excessive browser layout thrashing and garbage collection pauses, dropping frame rates below 20 FPS on standard classroom PCs with 2GB of RAM.'
    ),

    bullet(
      '4. Network Latency, Buffer Bloat, and Coordinate Flooding',
      'Continuous freehand pen sketching generates 60 to 120 pointer coordinate updates per second per active user. In a classroom session with 15 concurrent collaborators, standard whiteboard architectures emit hundreds of raw JSON messages per second over standard WebSockets. Transmitting full JSON geometric payloads over constrained Wi-Fi channels induces severe buffer bloat, packet serialization latency, and visual cursor stutter.'
    ),

    bullet(
      '5. Concurrency and Divergent State Conflicts',
      'When multiple users concurrently manipulate identical canvas elements (e.g., repositioning, resizing, or altering color tokens of a sticky note or diagram node), network packet reordering and transmission delays can induce state divergence without a mathematically sound conflict resolution mechanism. Standard client-server architectures lack deterministic tie-breaking logic for concurrent offline edits.'
    ),

    bullet(
      '6. Proprietary Vendor Lock-in and Data Sovereignty Risks',
      'Proprietary SaaS whiteboards store sensitive whiteboard sketches, intellectual property, and system architectural diagrams in closed cloud silos. Users are subjected to restrictive export limits (often restricted to low-resolution watermarked images) and risk total data loss if the service changes pricing tiers or sunsets abruptly, as demonstrated by the Jamboard shutdown. An open, local-first alternative is urgently required.'
    ),

    p(
      'To solve these pressing challenges, this project presents AetherBoard—a high-performance, real-time multi-user collaborative whiteboard engineered around low-latency WebSocket protocols, an optimized HTML5 Canvas 2D dual-buffer rendering engine, and deterministic Last-Write-Wins (LWW) operational state sequencing.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 40, spaceAfter: 40 }
    )
  ]);

  // =========================================================================
  // PAGE 9: 1.2 PROPOSED SOLUTION: AETHERBOARD (Philosophy & Core Idea)
  // =========================================================================
  pages.push([
    heading2('1.2 Proposed Solution: AetherBoard'),
    p(
      'To address these challenges, this project presents AetherBoard: an ultra-lean, offline-resilient, deterministic collaborative whiteboard system. AetherBoard features a distinctive multi-layer architecture establishing sub-50ms bidirectional event pipelines, hardware-accelerated 60 FPS multi-cursor interpolation, coordinate delta-encoding achieving over 85% network bandwidth reduction, and local-first offline LAN survivability.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    p('Core Architectural Philosophy:', { bold: true, size: 24, color: PRIMARY_COLOR }),
    p(
      'Modern groupware must decouple from persistent cloud internet dependencies. Grounded in the principles of Local-First Software formalized by Kleppmann et al., AetherBoard treats the local client device as the primary owner and processor of user data. By combining an authoritative monotonic sequence gateway with client-side Lamport timestamped Last-Write-Wins (LWW) operational arbitration, AetherBoard achieves mathematically provable state convergence without distributed locks.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    p('Dual-Buffer Canvas 2D Engine:', { bold: true, size: 24, color: PRIMARY_COLOR }),
    p(
      'An optimized dual-layer HTML5 Canvas 2D engine separates static scene graph objects from active drawing scratchpads. Instead of re-rendering thousands of historic vector paths on every pointer event, the engine maintains an in-memory offscreen buffer for committed strokes and composites it onto the active screen in under 2 milliseconds via GPU hardware blitting, allowing smooth 60 FPS rendering on 2GB RAM PCs.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    p('Adaptive Coordinate Delta-Encoding:', { bold: true, size: 24, color: PRIMARY_COLOR }),
    p(
      'To eliminate network socket congestion, AetherBoard introduces spatial point-sampling filtering and relative delta quantization. Rather than transmitting absolute 64-bit floating-point coordinates, strokes are encoded as integer offsets relative to preceding stroke anchors, slashing per-point payload sizes by over 73.2% and eliminating Wi-Fi buffer bloat.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 40 }
    )
  ]);

  // =========================================================================
  // PAGE 10: 1.2 PROPOSED SOLUTION (FIG 1 & FIG 2)
  // =========================================================================
  pages.push([
    p('System Tier Architecture:', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 20, spaceAfter: 20 }),
    codeBlock([
      '┌──────────────────────────────────────────────────────────────────┐',
      '│ Presentation: [Stylus/Mouse/Touch Capture] ──► [Filter ε=2.5px]  │',
      '│ Architecture: [Dual-Buffer Canvas 2D]      ──► [Optimistic UI]   │',
      '├──────────────────────────────────────────────────────────────────┤',
      '│ Network Gate: [Delta Coordinate Encoder]   ──► [Sub-50ms Gateway]│',
      '│ RFC 6455 Hub: [Binary WebSocket Frames]    ──► [Room Multiplexer]│',
      '├──────────────────────────────────────────────────────────────────┤',
      '│ Consensus:    [Monotonic Sequencer]        ──► [Lamport Clock]   │',
      '│ Concurrency:  [Authoritative LWW Engine]   ──► [Conflict-Free]   │',
      '├──────────────────────────────────────────────────────────────────┤',
      '│ Storage Layer:[Peer Broadcast Backplane]   ──► [Fan-out Delivery]│',
      '│ Persistence:  [IndexedDB Cache]            ──► [Atomic JSON Disk]│',
      '└──────────────────────────────────────────────────────────────────┘'
    ]),
    figCaption('Fig 1: System Architecture'),

    p('Block Diagram & Component Interaction:', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 20, spaceAfter: 20 }),
    codeBlock([
      '┌─────────────────────────┐                   ┌─────────────────────────┐',
      '│     CLIENT RUNTIME      │                   │      SERVER RUNTIME     │',
      '│  (React 18 + Canvas 2D) │                   │   (Node.js / Express)   │',
      '├─────────────────────────┤                   ├─────────────────────────┤',
      '│  - Input Event Capture  │  POST /api/rooms  │  - Express REST Router  │',
      '│  - Matrix Transformer   ├──────────────────►│  - Room Lifecycle Mgr   │',
      '│  - Local Cache (IDB)    │◄──────────────────┤  - Active Sessions Map  │',
      '│                         │  Session Init/Auth│                         │',
      '│  - Delta Compression    │                   │  - WebSocket Gateway    │',
      '│  - Frame Assembler      │  WebSocket Frame  │  - Monotonic Sequencer  │',
      '│  - Optimistic Renderer  ├──────────────────►│  - Lamport Clock Order  │',
      '│  - Remote State Merger  │◄──────────────────┤  - Broadcast Fan-out    │',
      '│                         │  Delta Broadcast  │  - Atomic Snapshot Disk │',
      '└─────────────────────────┘                   └─────────────────────────┘'
    ]),
    figCaption('Fig 2: Block Diagram'),

    p(
      'Working Flow: (1) Client captures pointerdown/pointermove; (2) Delta encoder quantizes coordinates; (3) WebSocket gateway verifies room membership; (4) Sequencer assigns monotonic sequence number; (5) Broadcast backplane replicates delta frame to peers; (6) Peer state machines apply LWW arbitration; (7) Offscreen canvas rasterizes vector path.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 20, spaceAfter: 30 }
    )
  ]);

  // =========================================================================
  // PAGE 11: 1.2 KEY INNOVATIONS & SIMULATION MODEL
  // =========================================================================
  pages.push([
    p('Key Innovations of AetherBoard:', { bold: true, size: 26, color: PRIMARY_COLOR, spaceBefore: 40, spaceAfter: 60 }),

    bullet(
      'Parallel Consensus & Micro-Batching',
      'Sub-50ms event transmission gateway relaying cursor movements and vector strokes with minimal latency, utilizing event micro-batching during high-frequency input bursts.'
    ),

    bullet(
      'Dual-Layer 2D Canvas Engine',
      'Off-screen base canvas buffer for committed elements combined with dynamic overlay scratchpad for active strokes, guaranteeing locked 60 FPS refresh rates even under 1,500+ active vector elements.'
    ),

    bullet(
      'Coordinate Delta Compression',
      'Decimation of high-frequency jitter combined with relative coordinate encoding, delivering an 85.2% reduction in payload size over raw JSON (slashing point sizes from 142 bytes down to 38 bytes).'
    ),

    bullet(
      'Deterministic LWW State Convergence',
      'Monotonically increasing Lamport timestamped operational sequencing ensuring deterministic reconciliation without requiring heavyweight distributed locks or consensus rounds.'
    ),

    bullet(
      'Offline-First LAN Survivability',
      'Full whiteboard functionality over an offline classroom Wi-Fi router with zero cloud dependence, backed by IndexedDB persistence and instant QR code join.'
    ),

    bullet(
      'Real-Time Empirical Telemetry HUD',
      'Integrated sliding diagnostic HUD providing live round-trip time (RTT), frame rate (FPS), network compression ratios, and authoritative sequence counters.'
    ),

    heading2('Simulation and Execution Model'),
    p(
      'The system is implemented and evaluated using the following production-grade runtime stack:',
      { spaceBefore: 20, spaceAfter: 30 }
    ),
    bullet('Runtime Environment', 'Node.js v20+ LTS executing asynchronous event-driven I/O with libuv worker threads.'),
    bullet('Client Framework', 'React 18 with modern modular hooks, strict TypeScript interfaces, and HTML5 Canvas 2D API.'),
    bullet('Communication Engine', 'Full-duplex RFC 6455 WebSocket protocol with automated heartbeat ping/pong monitoring.')
  ]);

  // =========================================================================
  // PAGE 12: 1.3 OBJECTIVES AND SCOPE
  // =========================================================================
  pages.push([
    heading2('1.3 Objectives and Scope'),
    p('Objectives:', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 20, spaceAfter: 40 }),
    bullet('Objective 1', 'To design and implement a sub-50ms bidirectional WebSocket communication pipeline for stroke and live cursor synchronization across 20+ concurrent users.'),
    bullet('Objective 2', 'To construct an optimized, hardware-accelerated HTML5 Canvas 2D rendering subsystem supporting freehand drawing, spline smoothing, shapes, sticky notes, and text at locked 60 FPS.'),
    bullet('Objective 3', 'To formulate and verify a deterministic Last-Write-Wins (LWW) timestamped operational sequencing protocol that guarantees conflict-free state convergence under packet reordering.'),
    bullet('Objective 4', 'To implement coordinate decimation and delta encoding achieving greater than 70% reduction in network payload sizes over standard WebSocket JSON serialization.'),
    bullet('Objective 5', 'To realize a distributed peer topology supporting multi-user cursor interpolation, user presence awareness, and dynamic attribution badges.'),
    bullet('Objective 6', 'To engineer a local-first persistence mechanism via IndexedDB and offline classroom Wi-Fi hosting for network-severed educational environments.'),

    p('Scope of the Project:', { bold: true, size: 24, color: PRIMARY_COLOR, spaceBefore: 40, spaceAfter: 30 }),
    p(
      'The scope of Major Project-1 encompasses the complete architectural design, engineering implementation, and empirical benchmarking of the AetherBoard engine. The deliverables include: (1) full-duplex WebSocket gateway; (2) dual-buffer HTML5 Canvas 2D engine; (3) deterministic LWW conflict resolution core; (4) room-based tenancy model with role permissions; (5) raster (PNG) and vector (SVG) export engines; (6) offline-first local cache synchronization protocol built upon IndexedDB; and (7) standalone classroom Wi-Fi host mode with live QR code join.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 40 }
    ),

    p('Expected Academic and Practical Outcomes:', { bold: true, size: 24, color: PRIMARY_COLOR }),
    p(
      'AetherBoard proves that modern web standards can deliver enterprise-grade visual responsiveness without recurring subscription costs or cloud vendor lock-in. By releasing the complete codebase as open-source software, this project directly restores visual digital collaboration for millions of students, educators, and software engineers globally.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 20, spaceAfter: 30 }
    )
  ]);

  return pages;
}
