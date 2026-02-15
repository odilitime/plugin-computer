import Jimp from 'jimp';
import type {
  AutomationDriver,
  Point,
  Size,
  Screenshot,
  MouseMoveOptions,
  MouseClickOptions,
  MouseDragOptions,
  MouseScrollOptions,
  KeyboardTypeOptions,
  KeyboardPressOptions,
  ScreenshotOptions,
  MouseButton,
  KeyModifier,
} from '../../types/index.js';

// NutJS types - we'll dynamically import the actual module
type NutMouse = typeof import('@nut-tree-fork/nut-js').mouse;
type NutKeyboard = typeof import('@nut-tree-fork/nut-js').keyboard;
type NutScreen = typeof import('@nut-tree-fork/nut-js').screen;
type NutButton = typeof import('@nut-tree-fork/nut-js').Button;
type NutKey = typeof import('@nut-tree-fork/nut-js').Key;
type NutStraightTo = typeof import('@nut-tree-fork/nut-js').straightTo;
type NutRegion = typeof import('@nut-tree-fork/nut-js').Region;

/**
 * NutJS implementation of the AutomationDriver interface.
 * Uses dynamic imports to avoid loading native bindings until needed.
 * Gracefully handles headless environments where no display is available.
 */
export class NutJsDriver implements AutomationDriver {
  private initialized = false;
  private available = false;
  private initError: string | null = null;

  // Dynamically loaded NutJS modules
  private mouse: NutMouse | null = null;
  private keyboard: NutKeyboard | null = null;
  private screen: NutScreen | null = null;
  private Button: NutButton | null = null;
  private Key: NutKey | null = null;
  private straightTo: NutStraightTo | null = null;
  private Region: NutRegion | null = null;

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    // Check for display availability before even trying to import NutJS
    // On Linux, check DISPLAY env var; on other platforms, assume available
    const platform = process.platform;
    if (platform === 'linux') {
      const display = process.env.DISPLAY;
      if (!display) {
        this.initialized = true;
        this.available = false;
        this.initError = 'No DISPLAY environment variable set (headless environment)';
        console.warn(`[NutJsDriver] ${this.initError} - running in degraded mode`);
        return;
      }
    }

    try {
      // Dynamically import NutJS to avoid loading native bindings at module load time
      const nutjs = await import('@nut-tree-fork/nut-js');

      this.mouse = nutjs.mouse;
      this.keyboard = nutjs.keyboard;
      this.screen = nutjs.screen;
      this.Button = nutjs.Button;
      this.Key = nutjs.Key;
      this.straightTo = nutjs.straightTo;
      this.Region = nutjs.Region;

      // Configure nut.js settings
      this.mouse.config.autoDelayMs = 100;
      this.mouse.config.mouseSpeed = 1000;
      this.keyboard.config.autoDelayMs = 50;

      // Try to access screen to verify display is available
      await this.screen.width();

      this.initialized = true;
      this.available = true;
    } catch (error) {
      this.initialized = true;
      this.available = false;
      this.initError = error instanceof Error ? error.message : String(error);

      // Log but don't throw - allow service to exist in degraded mode
      console.warn(`[NutJsDriver] Display not available - running in degraded mode: ${this.initError}`);
    }
  }

  async cleanup(): Promise<void> {
    this.initialized = false;
  }

  /**
   * Check if the driver is available (has display access)
   */
  isAvailable(): boolean {
    return this.available;
  }

  /**
   * Get initialization error message if driver is not available
   */
  getInitError(): string | null {
    return this.initError;
  }

  private ensureAvailable(): void {
    if (!this.available) {
      throw new Error(`NutJS driver not available: ${this.initError || 'No display found'}`);
    }
  }

  // Mouse operations
  async mouseMove(point: Point, options?: MouseMoveOptions): Promise<void> {
    this.ensureAvailable();
    const duration = options?.duration ?? 500;
    this.mouse!.config.mouseSpeed = duration > 0 ? 1000 / (duration / 1000) : 10000;

    await this.mouse!.move(this.straightTo!({ x: point.x, y: point.y }));
  }

  async mouseClick(point: Point, options?: MouseClickOptions): Promise<void> {
    this.ensureAvailable();
    const button = this.mapMouseButton(options?.button);
    const doubleClick = options?.doubleClick ?? false;
    const delay = options?.delay ?? 100;

    // Move to position first
    await this.mouse!.move(this.straightTo!({ x: point.x, y: point.y }));

    // Wait a bit before clicking
    await new Promise((resolve) => setTimeout(resolve, delay));

    if (doubleClick) {
      await this.mouse!.doubleClick(button);
    } else {
      await this.mouse!.click(button);
    }
  }

  async mouseDrag(from: Point, to: Point, options?: MouseDragOptions): Promise<void> {
    this.ensureAvailable();
    const button = this.mapMouseButton(options?.button);
    const duration = options?.duration ?? 500;

    // Move to start position
    await this.mouse!.move(this.straightTo!({ x: from.x, y: from.y }));

    // Press and hold
    await this.mouse!.pressButton(button);

    // Drag to end position
    this.mouse!.config.mouseSpeed = duration > 0 ? 1000 / (duration / 1000) : 10000;
    await this.mouse!.move(this.straightTo!({ x: to.x, y: to.y }));

    // Release
    await this.mouse!.releaseButton(button);
  }

  async mouseScroll(options: MouseScrollOptions): Promise<void> {
    this.ensureAvailable();
    const direction = options.direction ?? 'down';
    const amount = options.amount ?? 3;

    let scrollAmount = amount;
    if (direction === 'up' || direction === 'left') {
      scrollAmount = -amount;
    }

    if (direction === 'left' || direction === 'right') {
      await this.mouse!.scrollLeft(scrollAmount);
    } else {
      await this.mouse!.scrollDown(scrollAmount);
    }
  }

  async getMousePosition(): Promise<Point> {
    this.ensureAvailable();
    const pos = await this.mouse!.getPosition();
    return { x: pos.x, y: pos.y };
  }

  // Keyboard operations
  async keyboardType(text: string, options?: KeyboardTypeOptions): Promise<void> {
    this.ensureAvailable();
    const delay = options?.delay ?? 50;
    this.keyboard!.config.autoDelayMs = delay;

    if (options?.clearBefore) {
      // Select all and delete
      await this.keyboard!.pressKey(this.Key!.LeftControl, this.Key!.A);
      await this.keyboard!.releaseKey(this.Key!.LeftControl, this.Key!.A);
      await this.keyboard!.pressKey(this.Key!.Delete);
      await this.keyboard!.releaseKey(this.Key!.Delete);
    }

    await this.keyboard!.type(text);
  }

  async keyboardPress(key: string, options?: KeyboardPressOptions): Promise<void> {
    this.ensureAvailable();
    const delay = options?.delay ?? 50;
    this.keyboard!.config.autoDelayMs = delay;

    const nutKey = this.mapKey(key);
    const modifiers = (options?.modifiers ?? []).map((m) => this.mapModifier(m));

    if (modifiers.length > 0) {
      await this.keyboard!.pressKey(...modifiers, nutKey);
      await this.keyboard!.releaseKey(...modifiers, nutKey);
    } else {
      await this.keyboard!.pressKey(nutKey);
      await this.keyboard!.releaseKey(nutKey);
    }
  }

  // Screen operations
  async takeScreenshot(options?: ScreenshotOptions): Promise<Screenshot> {
    this.ensureAvailable();
    let image;

    if (options?.region) {
      const region = new this.Region!(
        options.region.x,
        options.region.y,
        options.region.width,
        options.region.height
      );
      image = await this.screen!.grabRegion(region);
    } else {
      image = await this.screen!.grab();
    }

    // Convert to buffer
    const jimp = await Jimp.read(Buffer.from(image.data));

    // Apply format and quality if specified
    const format = options?.format ?? 'png';
    const quality = options?.quality ?? 90;

    let buffer: Buffer;
    if (format === 'jpeg') {
      jimp.quality(quality);
      buffer = await jimp.getBufferAsync(Jimp.MIME_JPEG);
    } else {
      buffer = await jimp.getBufferAsync(Jimp.MIME_PNG);
    }

    // Generate base64
    const base64 = buffer.toString('base64');

    return {
      data: buffer,
      width: image.width,
      height: image.height,
      base64: `data:image/${format};base64,${base64}`,
    };
  }

  async getScreenSize(): Promise<Size> {
    this.ensureAvailable();
    const size = await this.screen!.width();
    const height = await this.screen!.height();
    return { width: size, height };
  }

  // Helper methods to map our types to nut.js types
  private mapMouseButton(button?: MouseButton): any {
    if (!this.Button) return null;
    switch (button) {
      case 'right':
        return this.Button.RIGHT;
      case 'middle':
        return this.Button.MIDDLE;
      case 'left':
      default:
        return this.Button.LEFT;
    }
  }

  private mapModifier(modifier: KeyModifier): any {
    if (!this.Key) return null;
    switch (modifier) {
      case 'shift':
        return this.Key.LeftShift;
      case 'ctrl':
        return this.Key.LeftControl;
      case 'alt':
        return this.Key.LeftAlt;
      case 'meta':
        return this.Key.LeftSuper;
      default:
        return this.Key.LeftControl;
    }
  }

  private mapKey(key: string): any {
    if (!this.Key) return null;

    // Map common key names to nut.js Key enum
    const keyMap: Record<string, any> = {
      enter: this.Key.Return,
      return: this.Key.Return,
      tab: this.Key.Tab,
      space: this.Key.Space,
      backspace: this.Key.Backspace,
      delete: this.Key.Delete,
      escape: this.Key.Escape,
      esc: this.Key.Escape,
      up: this.Key.Up,
      down: this.Key.Down,
      left: this.Key.Left,
      right: this.Key.Right,
      home: this.Key.Home,
      end: this.Key.End,
      pageup: this.Key.PageUp,
      pagedown: this.Key.PageDown,
      f1: this.Key.F1,
      f2: this.Key.F2,
      f3: this.Key.F3,
      f4: this.Key.F4,
      f5: this.Key.F5,
      f6: this.Key.F6,
      f7: this.Key.F7,
      f8: this.Key.F8,
      f9: this.Key.F9,
      f10: this.Key.F10,
      f11: this.Key.F11,
      f12: this.Key.F12,
    };

    const lowerKey = key.toLowerCase();
    if (keyMap[lowerKey]) {
      return keyMap[lowerKey];
    }

    // For single characters, try to map directly
    if (key.length === 1) {
      const upperKey = key.toUpperCase();
      if ((this.Key as any)[upperKey]) {
        return (this.Key as any)[upperKey];
      }
    }

    // Default to treating as a character
    return (this.Key as any)[key.toUpperCase()] ?? this.Key.A;
  }
}
