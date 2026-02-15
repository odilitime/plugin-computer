import type {
  Workflow,
  WorkflowStep,
  WorkflowExecutionResult,
  WorkflowStepType,
  AutomationDriver,
  Point,
  Screenshot,
} from '../types/index.js';

/**
 * Workflow engine for executing multi-step automation workflows
 */
export class WorkflowEngine {
  constructor(private driver: AutomationDriver) {}

  async executeWorkflow(workflow: Workflow): Promise<WorkflowExecutionResult> {
    const startTime = Date.now();
    const screenshots: Screenshot[] = [];
    let stepsCompleted = 0;

    try {
      const iterations = workflow.loop ? workflow.loopCount ?? 1 : 1;

      for (let i = 0; i < iterations; i++) {
        for (const step of workflow.steps) {
          await this.executeStep(step, screenshots);
          stepsCompleted++;
        }
      }

      return {
        success: true,
        stepsCompleted,
        totalSteps: workflow.steps.length * (workflow.loop ? workflow.loopCount ?? 1 : 1),
        duration: Date.now() - startTime,
        screenshots,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        stepsCompleted,
        totalSteps: workflow.steps.length * (workflow.loop ? workflow.loopCount ?? 1 : 1),
        duration: Date.now() - startTime,
        screenshots,
      };
    }
  }

  private async executeStep(step: WorkflowStep, screenshots: Screenshot[]): Promise<void> {
    switch (step.type) {
      case 'mouse_move':
        await this.driver.mouseMove(
          { x: step.params.x as number, y: step.params.y as number },
          step.params.options as any
        );
        break;

      case 'mouse_click':
        await this.driver.mouseClick(
          { x: step.params.x as number, y: step.params.y as number },
          step.params.options as any
        );
        break;

      case 'mouse_drag':
        await this.driver.mouseDrag(
          step.params.from as Point,
          step.params.to as Point,
          step.params.options as any
        );
        break;

      case 'mouse_scroll':
        await this.driver.mouseScroll(step.params as any);
        break;

      case 'keyboard_type':
        await this.driver.keyboardType(step.params.text as string, step.params.options as any);
        break;

      case 'keyboard_press':
        await this.driver.keyboardPress(step.params.key as string, step.params.options as any);
        break;

      case 'screenshot':
        const screenshot = await this.driver.takeScreenshot(step.params.options as any);
        screenshots.push(screenshot);
        break;

      case 'wait':
        await new Promise((resolve) => setTimeout(resolve, step.params.duration as number));
        break;

      default:
        throw new Error(`Unknown workflow step type: ${step.type}`);
    }
  }

  /**
   * Parse a workflow from JSON
   */
  static parseWorkflow(json: string): Workflow {
    const data = JSON.parse(json);
    return {
      id: data.id ?? crypto.randomUUID(),
      name: data.name,
      description: data.description,
      steps: data.steps,
      conditions: data.conditions,
      loop: data.loop ?? false,
      loopCount: data.loopCount ?? 1,
    };
  }

  /**
   * Create a simple workflow from natural language description
   * This is a basic implementation - can be enhanced with LLM parsing
   */
  static createSimpleWorkflow(description: string): Workflow {
    const steps: WorkflowStep[] = [];

    // Basic pattern matching for common actions
    const lines = description.split('\n').filter((line) => line.trim());

    for (const line of lines) {
      const lower = line.toLowerCase().trim();

      if (lower.startsWith('move to') || lower.startsWith('move mouse to')) {
        const coords = this.extractCoordinates(lower);
        if (coords) {
          steps.push({
            type: 'mouse_move' as WorkflowStepType,
            params: { x: coords.x, y: coords.y },
            description: line,
          });
        }
      } else if (lower.startsWith('click') || lower.startsWith('click at')) {
        const coords = this.extractCoordinates(lower);
        if (coords) {
          steps.push({
            type: 'mouse_click' as WorkflowStepType,
            params: { x: coords.x, y: coords.y },
            description: line,
          });
        }
      } else if (lower.startsWith('type')) {
        const text = line.substring(line.indexOf('type') + 4).trim().replace(/^["']|["']$/g, '');
        steps.push({
          type: 'keyboard_type' as WorkflowStepType,
          params: { text },
          description: line,
        });
      } else if (lower.startsWith('press')) {
        const key = line.substring(line.indexOf('press') + 5).trim();
        steps.push({
          type: 'keyboard_press' as WorkflowStepType,
          params: { key },
          description: line,
        });
      } else if (lower.startsWith('wait')) {
        const duration = parseInt(lower.match(/\d+/)?.[0] ?? '1000');
        steps.push({
          type: 'wait' as WorkflowStepType,
          params: { duration },
          description: line,
        });
      } else if (lower.includes('screenshot')) {
        steps.push({
          type: 'screenshot' as WorkflowStepType,
          params: {},
          description: line,
        });
      }
    }

    return {
      id: crypto.randomUUID(),
      name: 'Generated Workflow',
      description,
      steps,
    };
  }

  private static extractCoordinates(text: string): Point | null {
    const match = text.match(/(\d+)\s*,\s*(\d+)/);
    if (match) {
      return {
        x: parseInt(match[1]),
        y: parseInt(match[2]),
      };
    }
    return null;
  }
}

