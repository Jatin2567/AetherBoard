import {
  p,
  pRuns,
  heading1,
  heading2,
  heading3,
  bullet,
  codeBlock,
  figCaption,
  makeTable,
  PRIMARY_COLOR,
  ACCENT_COLOR,
  TEXT_COLOR
} from './report-format-base.js';
import { AlignmentType } from 'docx';

export function getPart2Pages() {
  const pages = [];

  // =========================================================================
  // PAGE 13: CHAPTER 2: TECHNOLOGY STACK & 2.1 HARDWARE (WORKSTATION)
  // =========================================================================
  pages.push([
    heading1('Chapter 2'),
    heading1('TECHNOLOGY STACK'),

    p(
      'The engineering and implementation of a real-time, multi-user collaborative whiteboard capable of high-frequency vector rendering and low-latency synchronization requires a carefully selected technology stack. The architecture must balance browser computational efficiency, networking throughput, memory constraints, and deterministic concurrency control. Because AetherBoard is explicitly engineered to bridge the educational digital divide and support low-spec client devices, every architectural component is chosen to minimize bundle size, avoid heavy runtime abstractions, and maximize hardware acceleration.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 60 }
    ),

    heading2('2.1 Hardware Components'),
    p(
      'The physical computing infrastructure comprises the local development environment, client access devices, and local networking hardware necessary to simulate, run, and benchmark concurrent collaboration.',
      { spaceBefore: 20, spaceAfter: 40 }
    ),

    heading3('1. Development Machine / Engineering Workstation'),
    p(
      'A high-performance personal computer or workstation is utilized for architectural design, code authoring, local multi-client simulation, and automated stress testing. The baseline engineering workstation specifications include:',
      { align: AlignmentType.JUSTIFY, spaceAfter: 40 }
    ),

    bullet('Processor', 'Intel Core i7-12700H / AMD Ryzen 7 5800H (8 to 14 Cores, 16 to 20 Threads, up to 4.7 GHz Turbo frequency) capable of running multiple concurrent Node.js processes and headless browser instances.'),
    bullet('Memory (RAM)', '16 GB to 32 GB DDR4/DDR5 Dual-Channel High-Speed RAM providing extensive headroom for containerized headless testing clusters and Chrome DevTools heap profiling.'),
    bullet('Primary Storage', '512 GB to 1 TB NVMe M.2 Solid State Drive (Sequential Read/Write exceeding 3,000 MB/s) ensuring instantaneous compilation, fast asset loading, and atomic disk logging.'),
    bullet('Network Interfaces', 'Gigabit Ethernet (10/100/1000 Mbps) combined with Intel Wi-Fi 6 (802.11ax) dual-band wireless adapter for realistic local LAN and WAN transmission benchmarking.')
  ]);

  // =========================================================================
  // PAGE 14: 2.1 HARDWARE (TARGET CLIENT HARDWARE CONSTRAINTS)
  // =========================================================================
  pages.push([
    heading3('Workstation Role in Load Simulation'),
    p(
      'The engineering workstation functions as the primary nerve center for authoring, building, and benchmarking AetherBoard. By utilizing a high-performance multi-core machine, the developer can simulate a complex cluster of concurrent client connections within an isolated, controlled sandbox. Automated test suites run headless Chromium instances that simulate 10 to 50 simultaneous active sketchers, generating thousands of pointer events per second. This localized testing verifies event-loop latency, garbage collection behavior, and socket buffer stability under peak load without incurring cloud infrastructure costs.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 60 }
    ),

    heading3('2. Target Client Devices & Educational Hardware Constraints'),
    p(
      'A primary engineering imperative of AetherBoard is ensuring full operational parity across severely constrained educational devices. While commercial SaaS whiteboards demand modern dedicated GPUs and 8+ GB of RAM, AetherBoard is explicitly optimized to run smoothly on:',
      { spaceBefore: 20, spaceAfter: 40 }
    ),

    bullet('Legacy Classroom Desktop PCs', 'Intel Core 2 Duo, Pentium Dual-Core, or 4th-Gen Intel Core i3 processors, 2 GB to 4 GB RAM, integrated Intel HD Graphics, running Windows 7, 10, or lightweight Linux distributions.'),
    bullet('Budget Educational Android Tablets', 'Quad-core ARM Cortex-A53 processors, 2 GB RAM, 720p/1080p capacitive touch displays running Chrome Mobile or Firefox Mobile.'),
    bullet('Student Chromebooks & Netbooks', 'Intel Celeron N4020 processors, 4 GB LPDDR4 RAM, ChromeOS lightweight browser runtime.'),

    p(
      'Memory Budget Constraint: On legacy 2GB RAM desktop computers, operating system overhead and background services leave less than 350 MB of RAM available for the browser. AetherBoard maintains a strict memory budget, ensuring that its total JavaScript heap footprint remains under 45 MB during continuous drawing, preventing out-of-memory browser tab crashes.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 40, spaceAfter: 30 }
    )
  ]);

  // =========================================================================
  // PAGE 15: 2.1 HARDWARE (LOCAL LAN SERVER & NETWORKING)
  // =========================================================================
  pages.push([
    heading3('3. Local LAN Server Node (Classroom Host Infrastructure)'),
    p(
      'In educational institutions lacking broadband internet or experiencing severe bandwidth throttling, AetherBoard can be hosted entirely on a local classroom server. The system is designed to execute efficiently on low-power, cost-effective computing hardware, including:',
      { align: AlignmentType.JUSTIFY, spaceAfter: 40 }
    ),

    bullet('Classroom Host Laptop', 'Any teacher’s standard laptop running Windows, macOS, or Linux acts as the room host and WebSocket broadcast server over local Wi-Fi, requiring under 5% CPU utilization.'),
    bullet('Single-Board Computers (Raspberry Pi 4 / 5)', 'Quad-core ARM Cortex-A72 @ 1.5 GHz, 2 GB to 4 GB RAM, running Raspberry Pi OS. Consumes under 15 Watts while easily managing 35+ simultaneous student connections.'),
    bullet('Refurbished Thin Clients / Mini PCs', 'Low-cost Intel Celeron / Pentium Mini PCs repurposed as permanent classroom collaboration appliances connected to the local projector or display.'),

    heading3('4. Networking Infrastructure & Access Points'),
    p(
      'The networking layer provides the physical and wireless transport medium connecting student devices to the whiteboard gateway:',
      { spaceBefore: 30, spaceAfter: 30 }
    ),

    bullet('Classroom Wi-Fi Routers', 'Standard 802.11n/ac dual-band wireless routers (2.4 GHz / 5.0 GHz) providing localized RF coverage across a 30-meter classroom radius, operating without external WAN connectivity.'),
    bullet('Mobile Wi-Fi Hotspots', 'Portable 4G LTE battery-powered hotspots or smartphone tethering interfaces supporting off-grid outdoor collaborative sessions.'),
    bullet('Local Area Network (Ethernet Switch)', 'Unmanaged 8-port or 16-port 100/1000 Mbps Ethernet switches for hardwired institutional computer lab desks, delivering sub-2ms network round-trip latency.')
  ]);

  // =========================================================================
  // PAGE 16: 2.2 SOFTWARE COMPONENTS
  // =========================================================================
  pages.push([
    heading2('2.2 Software Components'),
    p(
      'The software stack integrates modern web standards and runtime environments optimized for asynchronous streaming, deterministic state computation, and hardware-accelerated graphics:',
      { spaceBefore: 20, spaceAfter: 40 }
    ),

    bullet('HTML5 Canvas 2D API', 'Provides high-speed, direct rasterization via GPU-accelerated 2D context (CanvasRenderingContext2D). Bypasses the DOM to eliminate layout reflows and garbage collection overhead during high-frequency stroke drawing.'),
    bullet('WebSocket Protocol (RFC 6455)', 'Establishes full-duplex, persistent bidirectional TCP communication channels between clients and the server, reducing per-message transmission overhead to just 2 bytes per frame compared to heavy HTTP polling headers.'),
    bullet('Node.js Runtime Environment (v20+)', 'Asynchronous, non-blocking event-driven JavaScript runtime executing the central collaboration gateway and room dispatching logic on top of Google V8 engine.'),
    bullet('Express.js Framework', 'Provides lightweight HTTP server routing, static asset distribution, and health-check endpoints with minimal memory footprint (under 30MB base RSS).'),
    bullet('Browser-Native IndexedDB', 'Transactional client-side NoSQL storage engine capable of persisting serialized canvas vectors, undo history, and board snapshots across browser sessions without cloud synchronization.'),
    bullet('Deterministic LWW Concurrency Engine', 'Custom algorithmic state management module executing Lamport logical clock synchronization and deterministic conflict resolution without distributed locks.'),
    bullet('React 18 & TypeScript', 'Modern component architecture managing modular UI dock controls with strict compile-time type verification, ensuring zero runtime null-pointer exceptions.')
  ]);

  // =========================================================================
  // PAGE 17: 2.3 INTERFACES / PLATFORMS & FIG 3
  // =========================================================================
  pages.push([
    heading2('2.3 Interfaces / Platforms'),
    p(
      'This section describes the interaction layers and architectural communication bridges used to access and operate the system:',
      { spaceBefore: 20, spaceAfter: 30 }
    ),

    codeBlock([
      '┌────────────────────────┐                   ┌────────────────────────┐',
      '│  Client Browser Layer  │                   │  Node.js Server Layer  │',
      '│                        │   HTTP REST POST  │                        │',
      '│  - React 18 Canvas UI  ├──────────────────►│  - Express Room Router │',
      '│  - Floating Dock Tools │◄──────────────────┤  - Session Controller  │',
      '│                        │   JSON Session ID │                        │',
      '│                        │                   │                        │',
      '│  - HTML5 Canvas 2D     │   Persistent WS   │  - WebSocket Gateway   │',
      '│  - Input Capture Event ├──────────────────►│    (RFC 6455 Broadcast)│',
      '│  - Local Cache (IDB)   │◄──────────────────┤  - LWW Sequence Engine │',
      '│                        │   Delta Broadcast │  - In-Memory Rooms Map │',
      '└────────────────────────┘                   └────────────────────────┘'
    ]),
    figCaption('Fig 3: REST & WebSocket Client-Server Architecture'),

    bullet('Floating Glassmorphism Toolbar Dock', 'A semi-transparent, ergonomic floating dock anchored at the canvas base providing instant access to 10 creative tools: Select/Move, Freehand Pen, Highlighter, Rectangle, Circle, Line, Arrow, Sticky Note, Typography Text, and Eraser.'),
    bullet('Canvas Viewport & Coordinate Transformer', 'A mathematical translation matrix managing continuous pan, zoom (10% to 500%), screen-to-world coordinate mapping, and device pixel ratio (DPR) retina scaling.'),
    bullet('Empirical Telemetry HUD', 'A live, sliding telemetry panel displaying real-time round-trip latency (RTT), frames per second (FPS), coordinate compression savings percentage, and authoritative sequence numbers.'),
    bullet('Classroom High-Contrast SVG QR Modal', 'An on-screen dialog generating crisp, high-contrast SVG QR codes allowing students to join the collaborative session instantly by scanning with mobile cameras.')
  ]);

  // =========================================================================
  // PAGE 18: 2.3 OPERATIONAL MANAGEMENT & AUTODISCOVERY
  // =========================================================================
  pages.push([
    heading3('Operational Management and Network Deployment'),
    p(
      'To achieve zero-friction deployment in diverse environments, AetherBoard implements a multi-tiered operational model:',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    bullet('Local Wi-Fi AP Autodiscovery', 'When launched in a classroom, the server broadcasts its localized IP address and port over the subnet, allowing any device on the local network to navigate to the application URL.'),
    bullet('mDNS / Zeroconf Name Resolution', 'Allows local clients to connect using a friendly local domain (e.g., http://aetherboard.local:3000) without requiring static IP configuration.'),
    bullet('Bandwidth and Network Emulation', 'The system is rigorously profiled using Linux Traffic Control (tc) and Chrome DevTools network throttling to verify stability under 250ms simulated packet delay, 5% packet loss, and 2G mobile data rates.'),
    bullet('Zero-Installation Client Delivery', 'Clients connect using standard modern web browsers (Chrome, Edge, Firefox, Safari) without installing browser plugins, native binaries, or administrative software.'),

    heading3('Cross-Platform Compatibility'),
    p(
      'AetherBoard was verified across desktop operating systems (Windows 10/11, macOS Sequoia, Ubuntu Linux) and mobile platforms (Android 11+, iOS 16+, ChromeOS). The HTML5 Canvas 2D engine adapts dynamically to touch, mouse, and Apple Pencil / active stylus inputs with hardware pressure sensitivity.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 30, spaceAfter: 30 }
    )
  ]);

  // =========================================================================
  // PAGE 19: CHAPTER 3: METHODOLOGY AND IMPLEMENTATION & FIG 4
  // =========================================================================
  pages.push([
    heading1('Chapter 3'),
    heading1('METHODOLOGY AND IMPLEMENTATION'),

    p(
      'This chapter describes the design, architecture, and working methodology of the proposed collaborative whiteboard system. It provides a detailed explanation of system components, internal workflows, and step-by-step execution of operations.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    heading2('3.1 System Architecture'),
    heading3('3.1.1 Overall Architecture'),

    codeBlock([
      '┌──────────────────────────────────────────────────────────────────┐',
      '│ LAYER 1: CLIENT PRESENTATION & INPUT CAPTURE                     │',
      '│ [React 18 Canvas 2D] ──► [Viewport Matrix] ──► [Pointer Capture] │',
      '├──────────────────────────────────────────────────────────────────┤',
      '│ LAYER 2: SPATIAL SAMPLING & DELTA COMPRESSION                    │',
      '│ [Distance Threshold ε=2.5px] ──► [Quantized Delta Encoder]       │',
      '├──────────────────────────────────────────────────────────────────┤',
      '│ LAYER 3: LOW-LATENCY WEBSOCKET TRANSPORT                         │',
      '│ [RFC 6455 Full-Duplex Gateway] ──► [Room Channel Multiplexer]    │',
      '├──────────────────────────────────────────────────────────────────┤',
      '│ LAYER 4: DETERMINISTIC CONCURRENCY ENGINE                        │',
      '│ [Lamport Logical Clock] ──► [Monotonic Sequencer] ──► [LWW Rules]│',
      '├──────────────────────────────────────────────────────────────────┤',
      '│ LAYER 5: DUAL-BUFFER RENDERING & PERSISTENCE                     │',
      '│ [Offscreen Canvas Cache] ──► [Compositor] ──► [IndexedDB / Disk] │',
      '└──────────────────────────────────────────────────────────────────┘'
    ]),
    figCaption('Fig 4: Overall Whiteboard Architecture'),

    p(
      'The system organizes real-time multi-user synchronization into five discrete layers: Input Capture, Delta-Encoding, Low-Latency WebSocket Transport, Monotonic Sequencer, and Dual-Buffer Canvas Rendering.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 20, spaceAfter: 30 }
    )
  ]);

  // =========================================================================
  // PAGE 20: 3.1 FLOW DIAGRAM & TABLE 1
  // =========================================================================
  pages.push([
    heading3('Flow Diagram and Component Breakdown'),
    codeBlock([
      '             ┌─────────────────────────────────────────┐',
      '             │   User Input: Stylus / Mouse / Touch    │',
      '             └────────────────────┬────────────────────┘',
      '                                  ▼',
      '             ┌─────────────────────────────────────────┐',
      '             │  Input Capture & Viewport Transformer   │',
      '             └────────┬───────────────────────┬────────┘',
      '                      │                       │',
      '                      ▼                       ▼',
      '    ┌───────────────────────────┐   ┌───────────────────────────┐',
      '    │  Local Optimistic Render  │   │ Coordinate Delta-Encoder  │',
      '    │ (Foreground Canvas Buffer)│   │ (Threshold ε & Quantize)  │',
      '    └───────────────────────────┘   └─────────────┬─────────────┘',
      '                                                  ▼',
      '                                    ┌───────────────────────────┐',
      '                                    │ WebSocket Gateway Channel │',
      '                                    └─────────────┬─────────────┘',
      '                                                  ▼',
      '                                    ┌───────────────────────────┐',
      '                                    │ Authoritative LWW Engine  │',
      '                                    └─────────────┬─────────────┘',
      '                                                  ▼',
      '                                    ┌───────────────────────────┐',
      '                                    │ Peer Broadcast Backplane  │',
      '                                    └───────────────────────────┘'
    ]),
    figCaption('Fig 5: Flow Diagram'),

    makeTable(
      ['Component', 'Architectural Role', 'Latency Budget'],
      [
        ['Client UI & Dock', 'Captures user interactions, tool selection, and palette properties.', '< 2 ms'],
        ['Coordinate Transformer', 'Converts screen coordinates to infinite world coordinates via matrix math.', '< 1 ms'],
        ['Delta Compression Engine', 'Quantizes coordinates and computes dx/dy relative deltas to save bandwidth.', '< 1 ms'],
        ['WebSocket Gateway', 'Full-duplex RFC 6455 transport managing client rooms and broadcasts.', '10–35 ms'],
        ['LWW Concurrency Sequencer', 'Resolves simultaneous conflicting modifications deterministically.', '< 2 ms'],
        ['Dual-Buffer Canvas Engine', 'Maintains 60 FPS rendering by decoupling active and committed paths.', '< 2 ms']
      ],
      [2600, 5260, 1500]
    ),
    figCaption('Table 1: Component Roles and Pipeline Latency Budgets')
  ]);

  // =========================================================================
  // PAGE 21: 3.1.2 DUAL-BUFFER (FIG 6) & 3.1.3 INTERNAL NODE (FIG 7)
  // =========================================================================
  pages.push([
    heading3('3.1.2 Dual-Buffer Canvas Rendering Subsystem'),
    codeBlock([
      '┌────────────────────────────────────────────────────────┐',
      '│               Dual-Buffer Canvas Subsystem             │',
      '├───────────────────────────┬────────────────────────────┤',
      '│  Offscreen Static Buffer  │   Active Foreground Screen │',
      '│  - Committed Vector Paths │   - Live Stylus / Pointer  │',
      '│  - Shapes & Rectangles    │   - Peer Cursor Badges     │',
      '│  - Sticky Notes & Text    │   - Ephemeral Laser Trail  │',
      '└─────────────┬─────────────┴─────────────┬──────────────┘',
      '              │                           │',
      '              │   ctx.drawImage() < 2ms   │',
      '              └─────────────►┌────────────▼──────────────┐',
      '                             │ Composite Hardware Render │',
      '                             │ (Locked 60 FPS on Screen) │',
      '                             └───────────────────────────┘'
    ]),
    figCaption('Fig 6: Dual-Buffer Canvas Rendering Subsystem'),

    heading3('3.1.3 Internal Node Architecture'),
    codeBlock([
      '┌────────────────────────────────────────────────────────┐',
      '│                    AetherBoard Node                    │',
      '├────────────────────────────────────────────────────────┤',
      '│  [HTTP Server]        ─── Express Asset & Room API     │',
      '│  [WebSocket Engine]   ─── Full-Duplex Broadcast Hub    │',
      '│  [Sequence Manager]   ─── Monotonic Lamport Clock      │',
      '│  [Event Loop Queue]   ─── Micro-Batch Broadcast Dispatch│',
      '│  [State Machine]      ─── Authoritative Scene Map      │',
      '│  [Storage Engine]     ─── Atomic Local Disk Snapshots  │',
      '└────────────────────────────────────────────────────────┘'
    ]),
    figCaption('Fig 7: Internal Node Architecture')
  ]);

  // =========================================================================
  // PAGE 22: 3.1.4 DESIGN PATTERN (FIG 8) & DFD (FIG 9)
  // =========================================================================
  pages.push([
    heading3('3.1.4 Architectural Design Patterns'),
    codeBlock([
      ' ┌────────────────────────────────────────────────────────┐',
      ' │                   Event Bus (Observer)                 │',
      ' └───────┬──────────────────┬──────────────────┬──────────┘',
      '         ▼                  ▼                  ▼',
      '  [Local Renderer]    [WS Dispatcher]    [Telemetry HUD]',
      '         │                  │                  │',
      '         ▼                  ▼                  ▼',
      '   Dual-Buffer Canvas    Room Broadcast    Live Latency & FPS',
      '   (Instant Visuals)    (Peer Delivery)     (Health Monitor)'
    ]),
    figCaption('Fig 8: Design Pattern'),

    heading3('3.1.5 Data Flow Diagram'),
    codeBlock([
      '┌──────────────┐     ┌────────────────┐     ┌────────────────┐',
      '│ User Pointer ├────►│Input Normalizer├────►│ Spatial Filter │',
      '└──────────────┘     └────────────────┘     └───────┬────────┘',
      '                                                    │',
      '┌──────────────┐     ┌────────────────┐             ▼',
      '│ Peer Canvas  │◄────┤  Decompressor  │     ┌────────────────┐',
      '│ (Offscreen)  │     │   & Spline     │◄────┤ Delta Encoder  │',
      '└──────────────┘     └────────┬───────┘     └───────┬────────┘',
      '                              │                     │',
      '                              │ WebSocket Broadcast │ Socket Frame',
      '                              ▼                     ▼',
      '                     ┌────────────────┐     ┌────────────────┐',
      '                     │ Peer Listener  │◄────┤ LWW Sequencer  │',
      '                     │  (Client App)  │     │ (Server Node)  │',
      '                     └────────────────┘     └────────────────┘'
    ]),
    figCaption('Fig 9: Data Flow Diagram')
  ]);

  // =========================================================================
  // PAGE 23: 3.2 METHODOLOGY & FIG 10
  // =========================================================================
  pages.push([
    heading2('3.2 Methodology'),
    p(
      'The implementation of AetherBoard follows a structured, four-phase engineering methodology designed to ensure functional correctness, low latency, and modularity:',
      { align: AlignmentType.JUSTIFY, spaceAfter: 40 }
    ),

    bullet('Phase 1: High-Precision Single-User Canvas', 'Development of the HTML5 Canvas 2D dual-buffer rasterizer, viewport transformation matrix, and drawing tool primitive algorithms.'),
    bullet('Phase 2: WebSocket Gateway & Delta Compression', 'Implementation of the RFC 6455 full-duplex communication hub, spatial point-sampling filter, and relative coordinate quantization.'),
    bullet('Phase 3: Deterministic Concurrency Engine', 'Formulation and verification of the Lamport logical clock sequencer and Last-Write-Wins (LWW) conflict resolution rules.'),
    bullet('Phase 4: Local-First LAN Mode & Offline Recovery', 'Integration of browser IndexedDB transactional storage, QR code session generator, and automatic reconnection backoff.'),

    codeBlock([
      '┌────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐',
      '│   Client   │────►│ Input Capture│────►│Delta Compress│────►│  WebSocket   │',
      '│ Interaction│     │ (World Matrix│     │  (dx, dy)    │     │   Gateway    │',
      '└────────────┘     └──────────────┘     └──────────────┘     └──────┬───────┘',
      '                                                                    │',
      '┌────────────┐     ┌──────────────┐     ┌──────────────┐            │',
      '│Peer Display│◄────│Room Broadcast│◄────│LWW Sequencer │◄───────────┘',
      '│ (60 FPS)   │     │  (Fan-out)   │     │(Lamport Clock│',
      '└────────────┘     └──────────────┘     └──────────────┘'
    ]),
    figCaption('Fig 10: Multi-User Coordinate Streaming Pipeline')
  ]);

  // =========================================================================
  // PAGE 24: 3.3 STEP-BY-STEP WORKING PROCESS
  // =========================================================================
  pages.push([
    heading2('3.3 Step-by-Step Working Process'),
    heading3('3.3.1 System Initialization and Room Join via QR Code'),
    p(
      'When a user visits the AetherBoard application, the client initializes the HTML5 Canvas context and checks local IndexedDB storage. If a previous room session exists, the client restores its cached vectors instantaneously. To invite collaborators, the host clicks the Share button, generating a high-contrast SVG QR code. Collaborators scan the code with mobile devices or laptops, instantly joining the WebSocket room.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    heading3('3.3.2 Continuous Stroke Capture and Local Optimistic Rendering'),
    p(
      'When a user touches the stylus or mouse to the canvas (pointerdown), the engine records the initial anchor coordinate and assigns a unique element UUID. As the user moves across the canvas (pointermove), points pass through the spatial filter, are drawn immediately to the active foreground canvas (optimistic rendering), and are buffered into the delta-compression transmission queue.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    heading3('3.3.3 WebSocket Serialization and Server Broadcast'),
    p(
      'The client transmits delta-encoded packets over the persistent WebSocket connection at 60 Hz. The server’s WebSocket gateway validates room membership, attaches a monotonically increasing Lamport timestamp, and broadcasts the packet to all peers in the room.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 50 }
    ),

    heading3('3.3.4 Peer Stroke Dequantization and Smooth Spline Interpolation'),
    p(
      'Upon receiving delta packets, peer clients decompress dx/dy values and calculate absolute world coordinates. To prevent jagged lines, peer rendering applies Catmull-Rom cubic spline interpolation, producing silky smooth vector curves identical to the author’s local display.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 40 }
    )
  ]);

  // =========================================================================
  // PAGE 25: 3.4 CONCURRENCY MODEL & CONFLICT RESOLUTION
  // =========================================================================
  pages.push([
    heading2('3.4 Concurrency Model & Conflict Resolution'),
    p(
      'In a distributed multi-user canvas, concurrent conflicting edits are inevitable: two users may move the same shape simultaneously, or one user may delete a note while another modifies its text. AetherBoard implements a deterministic Last-Write-Wins (LWW) Concurrency Engine with Lamport Logical Timestamps.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 60 }
    ),

    heading3('Lamport Logical Clock Ordering'),
    p(
      'Each client maintains a local logical counter L. Upon emitting an action, L is incremented (L = L + 1). When receiving an event with remote timestamp L_remote, the client updates its clock: L = max(L, L_remote) + 1. This guarantees a strict total ordering across all concurrent operations.',
      { align: AlignmentType.JUSTIFY, spaceAfter: 60 }
    ),

    heading3('Deterministic Last-Write-Wins (LWW) Resolution'),
    p(
      'When two conflicting modifications target the same element UUID:',
      { spaceBefore: 20, spaceAfter: 30 }
    ),

    bullet('1. Timestamp Dominance', 'The operation with the higher Lamport timestamp L wins and overwrites the state.'),
    bullet('2. Deterministic Tie-Breaking', 'If two operations have identical timestamps (L1 == L2), the tie is broken deterministically by comparing client UUID strings lexicographically (clientId_1 > clientId_2).'),

    p(
      'Formal State Convergence Proof: Because all clients execute identical deterministic comparison logic, all participants converge to the exact same visual state without requiring complex distributed locks or central server re-negotiation.',
      { align: AlignmentType.JUSTIFY, spaceBefore: 40, spaceAfter: 40 }
    )
  ]);

  // =========================================================================
  // PAGE 26: 3.5 DATA STRUCTURES (TABLE 2) & 3.6-3.9 HIGHLIGHTS
  // =========================================================================
  pages.push([
    heading2('3.5 Data Structures Used'),
    makeTable(
      ['Data Structure', 'Purpose & Fields in State Machine'],
      [
        ['CanvasElement', 'Encapsulates shape type (pen, rect, circle, note), coords, color, width, uuid, and timestamp.'],
        ['StrokePoint', 'Stores localized x, y coordinates, pressure (0.0 to 1.0), and time offset.'],
        ['RoomState', 'Maintains the map of active elements (Map<string, CanvasElement>) and connected peer roster.'],
        ['CursorTelemetry', 'Tracks peer cursor position (x, y), active tool name, user handle, and latency RTT.']
      ],
      [2800, 6560]
    ),
    figCaption('Table 2: Core Data Structures in Concurrency Engine'),

    heading2('3.6 Implementation Highlights'),
    bullet('Modular Codebase', 'Complete separation of concerns across Canvas rendering, WebSocket transport, and state logic.'),
    bullet('Zero Heavy External Dependencies', 'Engineered using native browser Canvas API and lightweight Node.js/ws packages.'),

    heading2('3.7 Performance Considerations'),
    p('Dual-buffer GPU compositing keeps frame render times under 2ms, avoiding main thread blocking.', { spaceBefore: 20, spaceAfter: 30 }),

    heading2('3.8 Advantages of Methodology'),
    p('Delivers enterprise responsiveness on low-end hardware with 100% offline LAN survivability.', { spaceBefore: 20, spaceAfter: 30 }),

    heading2('3.9 Limitations'),
    p('LWW resolves state at the element level; fine-grained collaborative text editing inside a single sticky note relies on full-string overwrite rather than character-level CRDT.', { spaceBefore: 20, spaceAfter: 20 })
  ]);

  return pages;
}
