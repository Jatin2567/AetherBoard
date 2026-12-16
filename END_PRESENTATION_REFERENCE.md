# AetherBoard — End Presentation Quick Reference (All 12 Slides + Demo & Viva Cheat Sheet)

> **Server Status:** Running (`npm start`)  
> **Local URL:** `http://localhost:5000`  
> **Offline Wi-Fi LAN URL:** `http://10.176.90.133:5000`  
> **Presentation Deck:** `C:\Users\JATIN\Desktop\Major_Project\Major_Project_End_Presentation.pptx` (`.pdf` also exported)

---

## 1. 30-Second Elevator Pitch
> *"AetherBoard is an ultra-lightweight (**339.6 KB** client JS, **0 Rs** cost), offline-first real-time collaborative whiteboard built with React, Dual-Buffer HTML5 Canvas 2D, and WebSockets (RFC 6455). After Google Jamboard shut down in Oct 2024, **150M+ Indian students** lacked a free low-bandwidth canvas. AetherBoard runs directly over a local classroom Wi-Fi router with **zero internet**, achieving **1–14 ms sync latency (<50 ms target)**, **locked 60 FPS** on 2 GB RAM PCs, **73.2%–85.2% bandwidth savings** via $\epsilon$-decimation + delta encoding, and conflict-free **Lamport Last-Write-Wins (LWW)** synchronization."*

---

## 2. Slide-by-Slide Speaking Script (~6–8 Minutes Total)

| Slide | Focus | What to Say (15–30s each) |
| :--- | :--- | :--- |
| **1. Title** | Intro & Team | Introduce title, team (**Jatin Aggarwal, Priyanshi Singh, Deepshika Lohar, Manasvi Yadav**), guide (**Dr. Megha Rana**), and **IILM University**. |
| **2. Problem** | Market Gap & Technical Issues | Cite **150M+ Indian students** (UDISE+), **Oct 2024 Jamboard sunset**, **2 GB RAM lab PCs**, and **\$96–\$192/yr** Miro cost. Explain 4 tech bottlenecks: pointer flooding (60–120 ev/s), state conflicts, DOM/single-canvas lag, and zero offline mode. |
| **3. Objectives & Matrix** | 6 Targets & Competitors | Highlight all 6 targets & contrast against Miro, Jamboard, Excalidraw, tldraw v2 (>15 MB vs our **339.6 KB / 105.5 KB gzipped** bundle). |
| **4. System Architecture** | 3-Tier Stack | Walk left-to-right: **Tier 1** Client (React 19 + Dual Canvas + IndexedDB) $\to$ **Tier 2** Node.js/Express/WebSocket Gateway (`seq` + LWW) $\to$ **Tier 3** Disk Snapshots (`server/data/rooms`) + LAN IP discovery. |
| **5. Algorithms & Math** | Core Engineering | Explain: (1) **Dual-Buffer + Catmull-Rom splines** (base scene cached, scratchpad redraws every 16.6 ms); (2) **$\epsilon$-decimation** ($\epsilon = 2.5\text{ px}$) + relative delta stream $[x_0, y_0, \Delta x_1, \Delta y_1]$ (**85.2% savings**); (3) **Lamport LWW** (higher `lamportTs` wins; ties broken deterministically by `authorId`). |
| **6. Implemented UI** | Built Features | Point out **11 tools + shortcuts** (`V, P, H, R, C, L, A, S, T, X, E`), **Five-Dot cluster** (`#00F0FF`, `#10B981`, `#F59E0B`, `#8B5CF6`, `#F43F5E`), LERP cursors, QR join + Viewer role, Dark/White/Chalkboard themes, 2X PNG & SVG export, and Telemetry drawer. |
| **7. Test Suite** | Live Proof (`20/20 Pass`) | Show `npm test` passing **20/20** across all 5 suites, live `/api/health`, and `simulate-multiclient.js` hitting **1 ms** WS transit. |
| **8. Latency Chart** | RTT & Throughput | Show Chart: up to 20 users, Local LAN RTT = **22.8 ms** and 4G WAN RTT = **48.6 ms** (both $<50\text{ ms}$). Server sustains **147,000 msgs/s** egress at 50 users. |
| **9. FPS & Bandwidth** | Rendering & Compression | Contrast FPS curve: Single-Buffer crashes to **12.8 FPS** @ 1,500 paths while Dual-Buffer holds **58.4–60.0 FPS**. Delta compression reduces points from **142 B $\to$ 38 B (73.2% smaller)** and **0.0% Wi-Fi packet drops**. |
| **10. PERT / CPM** | 16-Week Timeline | Formula $T_e = (a+4m+b)/6$. Critical path **A $\to$ B $\to$ D $\to$ E $\to$ G $\to$ H = 16 weeks** (zero float); Tasks C (+1w) & F (+2w) ran in parallel. |
| **11. Deployment & Future** | Impact & Next Phases | Show 4 use cases (Classroom LAN, Lecture WAN, Tech Interview Laser, Corporate Intranet) + future upgrades: WebRTC P2P mesh, Yjs/Automerge CRDT text, AES-GCM E2EE, TensorFlow.js sketch-to-shape AI. |
| **12. Live Demo & Q&A** | Live Walkthrough | Follow the 5-step live demo script below and invite examiner questions. |

---

## 3. 2-Minute Live Demo Sequence (During Defense)
1. **Verify Running App:** Open `http://localhost:5000` in your browser (server is already started on Port `5000`).
2. **Create a Room & QR Join:** Enter a room ID (e.g., `demo-viva`) in Lobby $\to$ click **Share / QR** $\to$ show the LAN URL (`http://10.176.90.133:5000/?room=demo-viva`) and QR code (scan on phone OR open the Viewer link / 2nd browser tab).
3. **5-Dot Sync & Tools:** Draw with **Pen (`P`)** and **Sticky Note (`S`)** across two tabs $\to$ show the **5-Dot header indicators** & smooth **LERP cursors** syncing instantaneously.
4. **Telemetry Drawer:** Click **Telemetry** in the top-right $\to$ point to real-time **RTT (<50ms)**, **60 FPS**, **Monotonic `seq #`**, **Lamport `T`**, and **Payload Savings %**.
5. **Showroom Extras + Terminal Tests:** Trigger fading **Laser (`X`)**, switch **White / Chalkboard** theme, click **Export (PNG / SVG)**, and optionally run `npm test` + `node tests/simulate-multiclient.js` in terminal.

---

## 4. Top Viva Questions & Crisp Answers
1. **Why Lamport LWW instead of OT or full CRDTs?**
   OT requires complex geometric transformation matrices for 2D shapes; full CRDTs store heavy per-vertex tombstones that bloat 2 GB RAM browsers. Since whiteboard objects are discrete scene elements, Lamport timestamped LWW with `authorId` tie-breaking guarantees deterministic convergence in $O(1)$ time with minimal memory overhead.
2. **How do you maintain 60 FPS when 1,500+ strokes exist on canvas?**
   We split HTML5 Canvas into two layers: a **Base Scene Buffer** caching already-committed shapes and a **Scratchpad Overlay** redrawing only the active pointer stroke every 16.6 ms, avoiding full-scene re-rasterization per mouse move.
3. **How does Bandwidth Optimization achieve 73.2%–85.2% reduction?**
   First, **$\epsilon$-distance decimation** ($\epsilon = 2.5\text{ px}$) discards redundant points inside 2.5 px. Second, **delta encoding** packs coordinates as integers `[x0, y0, dx1, dy1, ...]` instead of repeated `{"x":..., "y":...}` keys, cutting trajectory burst size from `1617 B` to `240 B` (`85.2%`).
4. **What happens if the school's Wi-Fi drops mid-class?**
   Every edit saves locally in browser **IndexedDB** (`saveLocalSnapshot`) while the server saves debounced disk snapshots in `server/data/rooms/`, restoring full room state on reconnection.
5. **Can two simultaneous offline edits have identical Lamport timestamps?**
   Yes — `resolveLWW` breaks exact timestamp ties deterministically using lexicographical comparison of `authorId`, so all peers pick the exact same winner.

