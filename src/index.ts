import type { Plugin, IAgentRuntime } from '@elizaos/core';
import { ComputerService } from './services/computer-service.js';
import {
  mouseMoveAction,
  mouseClickAction,
  mouseDragAction,
  mouseScrollAction,
} from './actions/mouse-actions.js';
import { keyboardTypeAction, keyboardPressAction } from './actions/keyboard-actions.js';
import { takeScreenshotAction, analyzeScreenAction } from './actions/screen-actions.js';
import { executeWorkflowAction } from './actions/workflow-action.js';
import { computerProvider } from './providers/computer-provider.js';
import { printComputerBanner } from './banner.js';

export const computerPlugin: Plugin = {
  name: 'computer',
  description: 'Desktop automation plugin for mouse, keyboard, and screen control with workflow support',
  services: [ComputerService],
  actions: [
    // Mouse actions
    mouseMoveAction,
    mouseClickAction,
    mouseDragAction,
    mouseScrollAction,
    // Keyboard actions
    keyboardTypeAction,
    keyboardPressAction,
    // Screen actions
    takeScreenshotAction,
    analyzeScreenAction,
    // Workflow action
    executeWorkflowAction,
  ],
  providers: [computerProvider],
  init: async (_config: Record<string, string>, runtime: IAgentRuntime) => {
    // Print beautiful settings banner
    printComputerBanner(runtime);
  },
  tests: [
    {
      name: 'Computer Service Tests',
      tests: [
        {
          name: 'Computer service initialization',
          fn: async (runtime: IAgentRuntime) => {
            const service = await ComputerService.start(runtime);
            if (!service) {
              throw new Error('Failed to initialize ComputerService');
            }

            // Test basic screen info
            const screenSize = await service.getScreenSize();
            if (!screenSize.width || !screenSize.height) {
              throw new Error('Failed to get screen size');
            }

            console.log(`Screen size: ${screenSize.width}x${screenSize.height}`);
          },
        },
        {
          name: 'Mouse operations',
          fn: async (runtime: IAgentRuntime) => {
            const service = runtime.getService<ComputerService>('COMPUTER');
            if (!service) {
              throw new Error('ComputerService not available');
            }

            // Test mouse position
            const pos = await service.getMousePosition();
            console.log(`Current mouse position: (${pos.x}, ${pos.y})`);

            // Test mouse move
            await service.mouseMove({ x: 100, y: 100 });
            const newPos = await service.getMousePosition();
            console.log(`Moved mouse to: (${newPos.x}, ${newPos.y})`);
          },
        },
        {
          name: 'Screenshot capability',
          fn: async (runtime: IAgentRuntime) => {
            const service = runtime.getService<ComputerService>('COMPUTER');
            if (!service) {
              throw new Error('ComputerService not available');
            }

            const screenshot = await service.takeScreenshot();
            if (!screenshot.data || !screenshot.width || !screenshot.height) {
              throw new Error('Failed to take screenshot');
            }

            console.log(`Screenshot captured: ${screenshot.width}x${screenshot.height}`);
          },
        },
      ],
    },
  ],
};

// Export types for external use
export * from './types/index.js';
export { ComputerService } from './services/computer-service.js';
export { NutJsDriver } from './services/drivers/nutjs-driver.js';
export { WorkflowEngine } from './workflows/workflow-engine.js';




