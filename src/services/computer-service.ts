import { Service, logger } from '@elizaos/core';
import type { IAgentRuntime } from '@elizaos/core';
import { NutJsDriver } from './drivers/nutjs-driver.js';
import { WorkflowEngine } from '../workflows/workflow-engine.js';
import type {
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
  Workflow,
  WorkflowExecutionResult,
} from '../types/index.js';

/**
 * Computer automation service for desktop control.
 * Gracefully handles headless environments where no display is available.
 */
export class ComputerService extends Service {
  static serviceType = 'COMPUTER';

  capabilityDescription = 'Desktop automation service for mouse, keyboard, and screen control';

  private driver: NutJsDriver;
  private workflowEngine: WorkflowEngine;
  private initialized = false;
  private available = false;

  constructor(runtime?: IAgentRuntime) {
    super(runtime);
    // Initialize with default driver (NutJS)
    this.driver = new NutJsDriver();
    this.workflowEngine = new WorkflowEngine(this.driver);
  }

  static async start(runtime: IAgentRuntime): Promise<ComputerService> {
    const service = new ComputerService(runtime);
    await service.initialize();
    return service;
  }

  static async stop(runtime: IAgentRuntime): Promise<void> {
    const service = runtime.getService<ComputerService>('COMPUTER');
    if (service) {
      await service.stop();
    }
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      await this.driver.initialize();
      this.initialized = true;
      this.available = this.driver.isAvailable();

      if (this.available) {
        logger.info('ComputerService initialized with NutJS driver');
      } else {
        logger.warn(`ComputerService running in degraded mode - no display available: ${this.driver.getInitError()}`);
      }
    } catch (error) {
      this.initialized = true;
      this.available = false;
      logger.warn({ error }, 'ComputerService failed to initialize - running in degraded mode');
    }
  }

  async stop(): Promise<void> {
    if (!this.initialized) {
      return;
    }

    await this.driver.cleanup();
    this.initialized = false;
    this.available = false;

    logger.info('ComputerService stopped');
  }

  /**
   * Check if the service is available (has display access)
   */
  isAvailable(): boolean {
    return this.available;
  }

  private ensureAvailable(): void {
    if (!this.available) {
      throw new Error('ComputerService not available - no display found. This service requires a graphical environment.');
    }
  }

  // Mouse operations
  async mouseMove(point: Point, options?: MouseMoveOptions): Promise<void> {
    this.ensureAvailable();
    return this.driver.mouseMove(point, options);
  }

  async mouseClick(point: Point, options?: MouseClickOptions): Promise<void> {
    this.ensureAvailable();
    return this.driver.mouseClick(point, options);
  }

  async mouseDrag(from: Point, to: Point, options?: MouseDragOptions): Promise<void> {
    this.ensureAvailable();
    return this.driver.mouseDrag(from, to, options);
  }

  async mouseScroll(options: MouseScrollOptions): Promise<void> {
    this.ensureAvailable();
    return this.driver.mouseScroll(options);
  }

  async getMousePosition(): Promise<Point> {
    if (!this.available) {
      return { x: 0, y: 0 };
    }
    return this.driver.getMousePosition();
  }

  // Keyboard operations
  async keyboardType(text: string, options?: KeyboardTypeOptions): Promise<void> {
    this.ensureAvailable();
    return this.driver.keyboardType(text, options);
  }

  async keyboardPress(key: string, options?: KeyboardPressOptions): Promise<void> {
    this.ensureAvailable();
    return this.driver.keyboardPress(key, options);
  }

  // Screen operations
  async takeScreenshot(options?: ScreenshotOptions): Promise<Screenshot> {
    this.ensureAvailable();
    return this.driver.takeScreenshot(options);
  }

  async getScreenSize(): Promise<Size> {
    if (!this.available) {
      return { width: 0, height: 0 };
    }
    return this.driver.getScreenSize();
  }

  // Workflow operations
  async executeWorkflow(workflow: Workflow): Promise<WorkflowExecutionResult> {
    this.ensureAvailable();
    return this.workflowEngine.executeWorkflow(workflow);
  }

  async executeWorkflowFromJson(json: string): Promise<WorkflowExecutionResult> {
    this.ensureAvailable();
    const workflow = WorkflowEngine.parseWorkflow(json);
    return this.workflowEngine.executeWorkflow(workflow);
  }

  async executeWorkflowFromDescription(description: string): Promise<WorkflowExecutionResult> {
    this.ensureAvailable();
    const workflow = WorkflowEngine.createSimpleWorkflow(description);
    return this.workflowEngine.executeWorkflow(workflow);
  }
}
