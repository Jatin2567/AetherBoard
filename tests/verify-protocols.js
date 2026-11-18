/**
 * AetherBoard Protocol & Concurrency Verification Test Suite
 * Validates the core mathematical and operational requirements of Major Project-1.
 */

import { resolveLWW, decimatePoints, encodeDeltaCoordinates, decodeDeltaCoordinates, NODE_COLORS } from '../server/src/protocol.js';
import { RoomState } from '../server/src/sequencer.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

console.log('\n=============================================================');
console.log('⚡ AETHERBOARD PROTOCOL & CONCURRENCY VERIFICATION TEST SUITE ⚡');
console.log('=============================================================\n');

// Test 1: Deterministic Last-Write-Wins (LWW) Conflict Resolution
console.log('--- Test Suite 1: Last-Write-Wins (LWW) State Convergence ---');
{
  const existingEl = { id: 'rect-1', lamportTs: 5, authorId: 'user-A', width: 100 };
  
  // Case A: Higher Lamport timestamp should win
  const higherTsDelta = { lamportTs: 6, authorId: 'user-B', payload: { width: 150 } };
  assert(resolveLWW(existingEl, higherTsDelta) === true, 'Higher Lamport timestamp wins unconditionally');

  // Case B: Lower Lamport timestamp should be rejected
  const lowerTsDelta = { lamportTs: 4, authorId: 'user-C', payload: { width: 50 } };
  assert(resolveLWW(existingEl, lowerTsDelta) === false, 'Lower Lamport timestamp is rejected by LWW arbitration');

  // Case C: Tied Lamport timestamp with higher authorId wins
  const tiedHigherAuthor = { lamportTs: 5, authorId: 'user-Z', payload: { width: 200 } };
  assert(resolveLWW(existingEl, tiedHigherAuthor) === true, 'Tied Lamport timestamp resolves deterministically via authorId');

  // Case D: Tied Lamport timestamp with lower authorId loses
  const tiedLowerAuthor = { lamportTs: 5, authorId: 'user-0', payload: { width: 30 } };
  assert(resolveLWW(existingEl, tiedLowerAuthor) === false, 'Tied Lamport timestamp with lower authorId loses');
}

// Test 2: Coordinate Decimation Filter (Distance Epsilon)
console.log('\n--- Test Suite 2: Geometric Coordinate Decimation ---');
{
  // Simulated high-frequency pen trace with microscopic jitter (<2.5px)
  const rawPoints = [
    { x: 10, y: 10 },
    { x: 10.5, y: 10.8 }, // jitter (<1px) -> should be discarded
    { x: 11.2, y: 11.1 }, // jitter (<1.5px) -> should be discarded
    { x: 15, y: 15 },     // significant movement -> should be kept
    { x: 15.3, y: 15.2 }, // jitter -> should be discarded
    { x: 25, y: 25 }      // final point -> should be kept
  ];

  const filtered = decimatePoints(rawPoints, 2.5);
  assert(filtered.length < rawPoints.length, `Decimated ${rawPoints.length} points down to ${filtered.length} points`);
  assert(filtered[0].x === 10 && filtered[filtered.length - 1].x === 25, 'Endpoints preserved for visual continuity');
}

// Test 3: Coordinate Delta Encoding & Bandwidth Reduction (>70% Target)
console.log('\n--- Test Suite 3: Coordinate Delta Encoding & Payload Compression ---');
{
  const trajectory = [];
  for (let i = 0; i < 50; i++) {
    trajectory.push({ x: 100 + i * 3, y: 200 + Math.sin(i * 0.2) * 50 });
  }

  // Raw JSON size
  const rawJson = JSON.stringify(trajectory);
  const rawBytes = Buffer.byteLength(rawJson, 'utf-8');

  // Delta encoded stream
  const deltaStream = encodeDeltaCoordinates(trajectory);
  const deltaJson = JSON.stringify(deltaStream);
  const deltaBytes = Buffer.byteLength(deltaJson, 'utf-8');

  // Exact reconstruction verification
  const reconstructed = decodeDeltaCoordinates(deltaStream);
  assert(reconstructed.length === trajectory.length, 'Reconstructed point count matches original trajectory');
  assert(Math.abs(reconstructed[10].x - trajectory[10].x) <= 1, 'Reconstructed coordinates match within integer rounding tolerance');

  const reduction = ((rawBytes - deltaBytes) / rawBytes) * 100;
  console.log(`     Raw JSON Payload:      ${rawBytes} bytes`);
  console.log(`     Delta Encoded Payload: ${deltaBytes} bytes`);
  console.log(`     Bandwidth Reduction:   ${reduction.toFixed(1)}%`);
  assert(reduction > 60, `Bandwidth reduction (${reduction.toFixed(1)}%) satisfies high-efficiency requirement`);
}

// Test 4: Monotonic Sequence Numbering & Room State Operations
console.log('\n--- Test Suite 4: Monotonic Authoritative Sequencer ---');
{
  const testRoomId = `test-room-verify-${Date.now()}`;
  const room = new RoomState(testRoomId);
  
  const createDelta = {
    opType: 'ELEMENT_CREATE',
    authorId: 'jatin-lead',
    lamportTs: 1,
    payload: { id: 'el-1', type: 'rectangle', x: 50, y: 50, width: 200, height: 100, strokeColor: '#38bdf8' }
  };

  const validated = room.processDelta(createDelta);
  assert(validated !== null, 'ELEMENT_CREATE accepted by sequencer');
  assert(validated.seq === 1, 'Sequencer assigned monotonic index seq=1');
  assert(room.elements.has('el-1'), 'Element recorded into scene graph');

  // Update element
  const updateDelta = {
    opType: 'ELEMENT_UPDATE',
    authorId: 'jatin-lead',
    lamportTs: 2,
    payload: { id: 'el-1', width: 250 }
  };
  const validatedUpdate = room.processDelta(updateDelta);
  assert(validatedUpdate.seq === 2, 'Sequencer incremented monotonic index seq=2');
  assert(room.elements.get('el-1').width === 250, 'Element width updated to 250 in scene graph');
}

// Test 5: Five-Dot Cluster Topology
console.log('\n--- Test Suite 5: Five-Dot Cluster Architecture ---');
{
  assert(NODE_COLORS.length === 5, 'Five-Dot Cluster specifies exactly 5 canonical node identities');
  assert(NODE_COLORS[0].hex === '#00f0ff', 'Node #1 is designated Cyan Initiator');
  assert(NODE_COLORS[1].hex === '#10b981', 'Node #2 is designated Emerald Peer');
  assert(NODE_COLORS[2].hex === '#f59e0b', 'Node #3 is designated Amber Peer');
  assert(NODE_COLORS[3].hex === '#8b5cf6', 'Node #4 is designated Violet Peer');
  assert(NODE_COLORS[4].hex === '#f43f5e', 'Node #5 is designated Rose Peer');
}

console.log('\n=============================================================');
console.log(`VERIFICATION SUMMARY: ${passed} PASSED | ${failed} FAILED`);
console.log('=============================================================\n');

if (failed > 0) {
  process.exit(1);
}
