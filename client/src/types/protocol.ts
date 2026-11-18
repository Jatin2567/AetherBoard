/**
 * AetherBoard Protocol Types & Interfaces
 */

export interface NodeColor {
  id: string;
  name: string;
  hex: string;
  bg: string;
}

export const NODE_COLORS: NodeColor[] = [
  { id: 'node-1', name: 'Cyan (Initiator)', hex: '#00f0ff', bg: 'rgba(0, 240, 255, 0.15)' },
  { id: 'node-2', name: 'Emerald (Peer 1)', hex: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' },
  { id: 'node-3', name: 'Amber (Peer 2)', hex: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
  { id: 'node-4', name: 'Violet (Peer 3)', hex: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)' },
  { id: 'node-5', name: 'Rose (Peer 4)', hex: '#f43f5e', bg: 'rgba(244, 63, 94, 0.15)' },
];

export type ToolType = 
  | 'select' 
  | 'pencil' 
  | 'brush' 
  | 'rectangle' 
  | 'circle' 
  | 'line' 
  | 'arrow' 
  | 'sticky' 
  | 'text' 
  | 'laser'
  | 'eraser';

export type ElementType = 
  | 'pencil' 
  | 'brush' 
  | 'rectangle' 
  | 'circle' 
  | 'line' 
  | 'arrow' 
  | 'sticky' 
  | 'text';

export type CanvasTheme = 'dark' | 'white' | 'chalkboard';

export interface Point {
  x: number;
  y: number;
  pressure?: number;
}

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  points?: Point[];
  deltaPoints?: number[];
  strokeColor: string;
  fillColor?: string;
  strokeWidth: number;
  opacity?: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  stickyColor?: string;
  authorId: string;
  authorName?: string;
  lamportTs: number;
  seq?: number;
  zIndex?: number;
  updatedAt: number;
  isDeleted?: boolean;
}

export type OpType = 
  | 'ELEMENT_CREATE'
  | 'ELEMENT_UPDATE'
  | 'ELEMENT_DELETE'
  | 'CLEAR_CANVAS'
  | 'CURSOR_MOVE'
  | 'LASER_TRAIL'
  | 'USER_JOIN'
  | 'USER_LEAVE'
  | 'SYNC_ROOM'
  | 'PING'
  | 'PONG';

export interface DeltaMessage {
  opType: OpType;
  roomId: string;
  authorId: string;
  authorName?: string;
  nodeIndex?: number;
  lamportTs?: number;
  seq?: number;
  elementId?: string;
  payload?: any;
  timestamp: number;
}

export interface RemoteCursor {
  clientId: string;
  userName: string;
  nodeIndex: number;
  color: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isDrawing: boolean;
  activeTool?: ToolType;
  lastSeen: number;
}

export interface LaserPoint {
  x: number;
  y: number;
  color: string;
  timestamp: number;
  authorId: string;
}

export interface RoomPeer {
  id: string;
  name: string;
  nodeIndex: number;
  color: string;
  joinedAt: number;
  role: 'host' | 'editor' | 'viewer';
}

export interface WhiteboardSnapshot {
  roomId: string;
  seq: number;
  elements: CanvasElement[];
  createdAt: number;
  updatedAt: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'info' | 'success' | 'warning';
  timestamp: number;
}
