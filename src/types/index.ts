export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Region {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Screenshot {
  data: Buffer;
  width: number;
  height: number;
  base64?: string;
}

export enum MouseButton {
  LEFT = 'left',
  RIGHT = 'right',
  MIDDLE = 'middle',
}

export enum KeyModifier {
  SHIFT = 'shift',
  CTRL = 'ctrl',
  ALT = 'alt',
  META = 'meta',
}

export interface MouseMoveOptions {
  duration?: number;
  steps?: number;
}

export interface MouseClickOptions {
  button?: MouseButton;
  doubleClick?: boolean;
  delay?: number;
}

export interface MouseDragOptions {
  button?: MouseButton;
  duration?: number;
}

export interface MouseScrollOptions {
  direction?: 'up' | 'down' | 'left' | 'right';
  amount?: number;
}

export interface KeyboardTypeOptions {
  delay?: number;
  clearBefore?: boolean;
}

export interface KeyboardPressOptions {
  modifiers?: KeyModifier[];
  delay?: number;
}

export interface ScreenshotOptions {
  region?: Region;
  format?: 'png' | 'jpeg';
  quality?: number;
}

/**
 * Core automation driver interface that all drivers must implement
 */
export interface AutomationDriver {
  // Mouse operations
  mouseMove(point: Point, options?: MouseMoveOptions): Promise<void>;
  mouseClick(point: Point, options?: MouseClickOptions): Promise<void>;
  mouseDrag(from: Point, to: Point, options?: MouseDragOptions): Promise<void>;
  mouseScroll(options: MouseScrollOptions): Promise<void>;
  getMousePosition(): Promise<Point>;

  // Keyboard operations
  keyboardType(text: string, options?: KeyboardTypeOptions): Promise<void>;
  keyboardPress(key: string, options?: KeyboardPressOptions): Promise<void>;

  // Screen operations
  takeScreenshot(options?: ScreenshotOptions): Promise<Screenshot>;
  getScreenSize(): Promise<Size>;

  // Lifecycle
  initialize(): Promise<void>;
  cleanup(): Promise<void>;
}

/**
 * Workflow step types
 */
export enum WorkflowStepType {
  MOUSE_MOVE = 'mouse_move',
  MOUSE_CLICK = 'mouse_click',
  MOUSE_DRAG = 'mouse_drag',
  MOUSE_SCROLL = 'mouse_scroll',
  KEYBOARD_TYPE = 'keyboard_type',
  KEYBOARD_PRESS = 'keyboard_press',
  SCREENSHOT = 'screenshot',
  WAIT = 'wait',
  CONDITION = 'condition',
}

export interface WorkflowStep {
  type: WorkflowStepType;
  params: Record<string, unknown>;
  description?: string;
}

export interface WorkflowCondition {
  type: 'screen_contains' | 'mouse_at' | 'custom';
  params: Record<string, unknown>;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  steps: WorkflowStep[];
  conditions?: WorkflowCondition[];
  loop?: boolean;
  loopCount?: number;
}

export interface WorkflowExecutionResult {
  success: boolean;
  error?: string;
  stepsCompleted: number;
  totalSteps: number;
  duration: number;
  screenshots?: Screenshot[];
}




