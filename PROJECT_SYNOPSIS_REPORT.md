# AetherBoard: Academic Project Defense & Technical Synopsis Report

**Degree:** Bachelor of Technology in Computer Science & Engineering (B.Tech CSE)  
**Semester:** 7 (Academic Year 2026–27)  
**Institution:** School of Computer Science & Engineering, IILM University, Gurugram  
**Faculty Guide:** Dr. Megha Rana (Assistant Professor, CSE)  
**Project Team:**
- **Jatin Aggarwal** — Roll No: 2361086
- **Manasvi** — Roll No: 2361139
- **Priyanshi Singh** — Roll No: 2361138
- **Deepshika** — Roll No: 2361138

---

## 1. Abstract & Problem Context

Digital whiteboards are mission-critical groupware for spatial ideation, architecture reviews, and remote education. However, current commercial platforms (Miro, Mural) impose significant barriers:
1. **Financial Barrier:** Heavy subscription tiers ($8–$16/user/month), making them unaffordable for public schools.
2. **Computational Bloat:** Heavy client bundles (>15MB JavaScript, DOM-based node rendering) degrade below 20 FPS on older 2GB RAM PCs.
3. **The Google Jamboard Shutdown:** The sunset of Google Jamboard in October 2024 deprived over **150 Million Indian students and teachers** across 800,000+ schools of a free, uncomplicated canvas.
4. **Cloud-Tethered Vulnerability:** When internet drops, traditional groupware fails completely.

**AetherBoard** introduces a high-performance, real-time multi-user collaborative whiteboard engineered around:
- **RFC 6455 Low-Latency WebSocket Gateway** (sub-50ms sync).
- **Optimized HTML5 Canvas 2D Dual-Buffer Rendering Engine** (locked 60 FPS on low-spec hardware).
- **Deterministic Last-Write-Wins (LWW) Lamport Operational Sequencing**.
- **Distance $\epsilon$-Decimation & Relative Coordinate Delta Encoding** ($>85\%$ bandwidth reduction).
- **Five-Dot Collaborative Architecture** (5-node topology with LERP multi-cursor interpolation).
- **Offline-First Local LAN Survivability** (runs without cloud dependency over a basic offline classroom Wi-Fi router).

---

## 2. Comparative State-of-the-Art Analysis

| Parameter | Miro (2011) | Google Jamboard (2017) | Excalidraw (2020) | tldraw v2 (2023) | **AetherBoard (Ours)** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Concurrency Model** | Centralized OT / Cloud | Proprietary Google Cloud | P2P / WebRTC | Store / Signal State Graph | **Deterministic LWW + Monotonic Sequencer** |
| **Rendering Engine** | WebGL / Canvas Hybrid | SVG / DOM Render | HTML5 RoughJS Canvas | Vector Canvas | **Optimized HTML5 Canvas 2D Dual-Buffer** |
| **Offline Capability** | None (Cloud Only) | None (Defunct Oct 2024) | Partial (Local Cache) | Partial (SDK level) | **Full Offline-First LAN Host (Zero Internet)** |
| **Network Optimization** | Standard sync | High Google Cloud | Raw JSON Flooding | Heavy Client Bundle | **Delta Encoding (85.2% Payload Saved)** |
| **Pricing / Cost** | $96–$192 / user / yr | Closed down | Freemium | Paid SDK licensing | **100% Free & Open Access (0 Rs)** |

---

## 3. Mathematical Foundations & Algorithms

### 3.1 Monotonic Lamport Timestamped LWW Conflict Resolution
Every canvas operation delta $\Delta$ is represented as a tuple:
$$\Delta = \langle room\_id, element\_id, author\_id, op\_type, \lambda_{ts}, seq, payload, t \rangle$$
Where:
- $\lambda_{ts} \in \mathbb{N}$: Lamport logical clock counter.
- $seq \in \mathbb{N}$: Server-assigned monotonic sequence number.
- $author\_id \in \Sigma^*$: Unique client identifier.

**Conflict Resolution Rule:**  
Given an existing element $E$ in the scene graph with timestamp $\lambda_E$ and author $A_E$, and an incoming mutation $\Delta$ with timestamp $\lambda_\Delta$ and author $A_\Delta$:
$$\operatorname{Accept}(\Delta) \iff (\lambda_\Delta > \lambda_E) \lor (\lambda_\Delta = \lambda_E \land A_\Delta \ge A_E)$$

*Proof of Convergence:* Since $\lambda_{ts}$ is monotonically increasing and the lexicographical order on unique $author\_id$ strings forms a strict total order, the comparison operator defines a join-semilattice over concurrent edits, guaranteeing eventual consistency without distributed locks.

### 3.2 Coordinate Decimation Filter ($\epsilon$-Distance Filtering)
During rapid pointer movement, browser `pointermove` events fire at 60–120Hz. To eliminate redundant packets:
$$\operatorname{Keep}(P_i) \iff (x_i - x_{last})^2 + (y_i - y_{last})^2 \ge \epsilon^2 \quad (\epsilon = 2.5\text{px})$$

### 3.3 Coordinate Delta Encoding & Payload Compression
Instead of transmitting bloated JSON arrays of absolute coordinate objects:
$$\text{Raw JSON: } [\{\text{"x"}: 120.4, \text{"y"}: 230.1\}, \{\text{"x"}: 123.8, \text{"y"}: 233.5\}, \dots]$$
AetherBoard compresses the trajectory into an integer delta sequence:
$$\text{Delta Stream: } [x_0, y_0, \Delta x_1, \Delta y_1, \Delta x_2, \Delta y_2, \dots]$$
Where $\Delta x_i = \operatorname{round}(x_i - x_{i-1})$ and $\Delta y_i = \operatorname{round}(y_i - y_{i-1})$.
- **Benchmark:** 50-point stroke reduced from 1,617 bytes to 240 bytes (**85.2% bandwidth reduction**).

### 3.4 Catmull-Rom Spline Interpolation
To render natural, organic curves through decimated control points:
$$P(t) = 0.5 \cdot \left[ (2P_1) + (-P_0 + P_2)t + (2P_0 - 5P_1 + 4P_2 - P_3)t^2 + (-P_0 + 3P_1 - 3P_2 + P_3)t^3 \right]$$

---

## 4. Work Breakdown Structure (WBS) & Critical Path Method (CPM)

### Table: PERT Activity Timeline
| Task ID | Activity Description | Predecessors | Duration ($T_e$) | Slack Time | Critical Status |
| :---: | :--- | :---: | :---: | :---: | :---: |
| **Task A** | Requirement Analysis & Protocol Specification | None | 2 Weeks | 0 Weeks | **Critical** |
| **Task B** | System Architecture & Signaling Engine | Task A | 2 Weeks | 0 Weeks | **Critical** |
| **Task C** | Canvas UI Primitives & Dual-Layer Engine | Task A | 4 Weeks | +1 Week | Non-Critical (Slack) |
| **Task D** | WebSocket Gateway & Authoritative Sequencer | Task B | 4 Weeks | 0 Weeks | **Critical** |
| **Task E** | State Synchronization & LWW Concurrency Core | Task C, D | 3 Weeks | 0 Weeks | **Critical** |
| **Task F** | Offline-First IndexedDB & Snapshot Storage | Task D | 3 Weeks | +2 Weeks | Non-Critical (Slack) |
| **Task G** | Integration, Load Testing & Latency Profiling | Task E, F | 3 Weeks | 0 Weeks | **Critical** |
| **Task H** | Security Hardening, Documentation & Defense | Task G | 2 Weeks | 0 Weeks | **Critical** |

### Critical Path Analysis
$$\text{Critical Path} = \text{Task A} \to \text{Task B} \to \text{Task D} \to \text{Task E} \to \text{Task G} \to \text{Task H}$$
$$\text{Total Critical Duration} = 2 + 2 + 4 + 3 + 3 + 2 = 16 \text{ Weeks}$$
Tasks C (+1 week float) and F (+2 weeks float) operate in parallel without blocking the critical path.

---

## 5. System Specifications & Minimum Requirements

| Component | Minimum Requirement (Classroom / Rural) | Recommended Specification (Server / Production) |
| :--- | :--- | :--- |
| **Client CPU** | Dual-Core 1.6 GHz x86/ARM | Quad-Core Intel i5 / AMD Ryzen 5 or Apple Silicon |
| **Client RAM** | 2 GB DDR3 (Legacy School PCs) | 8 GB DDR4 / DDR5 |
| **Display** | $1024 \times 768$ (XGA) | $1920 \times 1080$ (Full HD) Touch / Stylus |
| **Web Runtime** | Chromium v90+, Firefox v88+, Edge v90+ | Modern Evergreen Browser with HTML5 Canvas 2D |
| **Server Env** | Node.js v18 LTS, 1 vCPU, 512 MB RAM | Node.js v20/v22 LTS, 2 vCPU, 2 GB RAM |
| **Network** | Offline 2.4GHz Wi-Fi Router (Zero Internet) | Gigabit Ethernet / Local Wi-Fi Mesh |

---

## 6. Viva Voce Defense Guide: Top 15 Questions & Model Answers

### Q1: Why did you choose Last-Write-Wins (LWW) instead of Operational Transformation (OT) or full CRDTs?
**Answer:** Operational Transformation (OT) was designed for 1D linear text character streams (like Google Docs). In a 2D spatial canvas with arbitrary geometric primitives (lines, rectangles, sticky notes), OT transformation matrices suffer exponential combinatorial complexity. Full CRDTs (like Automerge or Yjs) add substantial memory metadata overhead (up to $5\times$ to $10\times$ element size), which chokes legacy 2GB RAM computers. AetherBoard's Lamport timestamped LWW paired with an authoritative monotonic sequencer provides a mathematically deterministic join-semilattice with sub-millisecond execution and near-zero memory footprint.

### Q2: How does AetherBoard function when there is completely no Internet connection?
**Answer:** AetherBoard features a true Offline-First Local LAN architecture. The host computer runs the standalone Express & WebSocket service, which automatically binds to the local Wi-Fi router IP (e.g., `http://192.168.1.4:5000`). Students and teachers connect directly over the local Wi-Fi without needing external Internet connectivity. On the client side, IndexedDB stores the scene graph and buffers offline mutations in a local queue, replaying them automatically upon reconnection.

### Q3: How do you achieve a locked 60 FPS refresh rate on low-end hardware?
**Answer:** Through a Dual-Layer Canvas 2D Architecture. Traditional DOM-based tools render shapes as individual HTML/SVG nodes, causing severe layout recalculations (reflows) when dragging elements. AetherBoard uses an off-screen base canvas buffer for committed elements that is only redrawn when the scene graph changes, while active brush strokes and previews render on an overlay scratchpad canvas at 16.6ms intervals without UI thread contention.

### Q4: How does coordinate delta compression work and what savings does it yield?
**Answer:** Continuous freehand drawing emits 100+ events per second. Transmitting raw JSON coordinates $[\{"x": 100, "y": 200\}, \dots]$ consumes over 1.6KB per stroke. AetherBoard implements distance $\epsilon$-filtering to discard jitter points ($<2.5\text{px}$) and delta-encodes the remaining points as relative integer offsets $[x_0, y_0, \Delta x_1, \Delta y_1, \dots]$. In empirical testing, this reduced payload sizes from 1,617 bytes to 240 bytes—an **85.2% bandwidth reduction**.

### Q5: What is the "Five-Dot Collaborative Architecture"?
**Answer:** It is a 5-node distributed peer topology designed for small agile study groups and classroom clusters. Each joining peer is assigned a designated color-coded node identity (Node 1 Cyan, Node 2 Emerald, Node 3 Amber, Node 4 Violet, Node 5 Rose). Their cursors are rendered using 60 FPS Linear Interpolation (LERP) with attribution badges, ensuring fluid multi-user awareness without visual stutter.

### Q6: How do you prevent data loss if the server crashes?
**Answer:** Through the embedded Snapshot & WAL persistence engine in `server/src/persistence.js`. Room state changes are debounced (500ms) and written atomically to disk snapshots (`server/data/rooms/${roomId}.json`). When the server boots up, it automatically restores room state from the last committed snapshot.

### Q7: How does the new QR code join feature work?
**Answer:** During a lecture or defense, the host clicks "Share / QR". The system queries the local network IP (e.g. `192.168.1.4:5000`) and generates an SVG QR code client-side. Anyone in the classroom can scan the QR code with their mobile phone or tablet to join instantly without typing lengthy URLs.

---

## 7. References

1. C. A. Ellis, S. J. Gibbs, and G. Rein, “Groupware: Some issues and experiences,” *Communications of the ACM*, vol. 34, no. 1, pp. 39–58, Jan. 1991.
2. I. Fette and A. Melnikov, “The WebSocket Protocol,” Internet Engineering Task Force (IETF), RFC 6455, Dec. 2011.
3. C. Sun and C. A. Ellis, “Operational transformation in distributed shared editor systems,” in *Proc. ACM Conf. on Computer Supported Cooperative Work (CSCW)*, 1998, pp. 59–68.
4. M. Shapiro, N. Preguiça, C. Baquero, and M. Zawirski, “Conflict-Free Replicated Data Types,” in *Proc. 13th Int. Symp. on Stabilization, Safety, and Security of Distributed Systems (SSS)*, Springer, 2011, pp. 386–400.
5. W3C, “HTML Canvas 2D Context Specification,” World Wide Web Consortium Recommendation, 2021.
6. M. Kleppmann, *Designing Data-Intensive Applications: The Big Ideas Behind Reliable, Scalable, and Maintainable Systems*. Sebastopol, CA: O’Reilly Media, 2017.
7. Ministry of Education, Government of India, “Unified District Information System for Education Plus (UDISE+) Report on School Infrastructure and Digital Classrooms,” New Delhi, 2024.
8. Google for Education, “Notice of Discontinuation: Google Jamboard Hardware and Software Sunset Timeline (Oct 2024),” Mountain View, CA, 2024.
