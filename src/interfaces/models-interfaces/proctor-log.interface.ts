export enum ProctorEventTypes {
  FOCUS_LOST = 'FOCUS_LOST',
  FOCUS_GAINED = 'FOCUS_GAINED',
  BROWSER_RESIZE = 'BROWSER_RESIZE',
  MOUSE_LEAVE = 'MOUSE_LEAVE',
  PAGE_HIDDEN = 'PAGE_HIDDEN',
}

export interface ProctorLogMetadata {
  durationAwayMs?: number;
  browserDimensions?: { width: number; height: number };
  [key: string]: any;
}

export interface ProctorLogAttributes {
  id: number;
  attemptId: string;
  eventType: ProctorEventTypes;
  clientTimestamp: Date;
  serverTimestamp: Date;
  metadata?: ProctorLogMetadata;
  createdAt?: Date;
  updatedAt?: Date;
}
