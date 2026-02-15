import type { Action, IAgentRuntime, Memory, State, HandlerCallback } from '@elizaos/core';
import { ModelType } from '@elizaos/core';
import { ComputerService } from '../services/computer-service.js';

export const takeScreenshotAction: Action = {
  name: 'TAKE_SCREENSHOT',
  similes: ['SCREENSHOT', 'CAPTURE_SCREEN', 'SCREEN_CAPTURE'],
  description: 'Take a screenshot of the screen and attach it to the conversation',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'Take a screenshot',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Taking screenshot',
          action: 'TAKE_SCREENSHOT',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return text.includes('screenshot') || text.includes('capture screen');
  },
  handler: async (
    runtime: IAgentRuntime,
    _message: Memory,
    _state?: State,
    _options?: any,
    callback?: HandlerCallback
  ) => {
    const service = runtime.getService<ComputerService>('COMPUTER');
    if (!service) {
      throw new Error('ComputerService not available');
    }

    const screenshot = await service.takeScreenshot();

    if (callback) {
      // Attach the screenshot as a file attachment
      await callback({
        text: `Screenshot captured (${screenshot.width}x${screenshot.height})`,
        action: 'TAKE_SCREENSHOT',
        attachments: [
          {
            id: crypto.randomUUID(),
            url: screenshot.base64 || '',
            title: 'Screenshot',
            source: 'computer',
            description: `Screen capture ${screenshot.width}x${screenshot.height}`,
            text: screenshot.base64 || '',
          },
        ],
      });
    }
  },
};

export const analyzeScreenAction: Action = {
  name: 'ANALYZE_SCREEN',
  similes: ['WHAT_IS_ON_SCREEN', 'DESCRIBE_SCREEN', 'SEE_SCREEN'],
  description: 'Take a screenshot and analyze it using vision AI',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'What is on the screen?',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Analyzing screen...',
          action: 'ANALYZE_SCREEN',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return (
      (text.includes('what') || text.includes('describe') || text.includes('see')) &&
      text.includes('screen')
    );
  },
  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state?: State,
    _options?: any,
    callback?: HandlerCallback
  ) => {
    const service = runtime.getService<ComputerService>('COMPUTER');
    if (!service) {
      throw new Error('ComputerService not available');
    }

    const screenshot = await service.takeScreenshot();

    // Extract the question/prompt from the user's message
    const text = message.content.text || 'What is shown on this screen?';
    const prompt = text;

    try {
      // Use vision model to analyze the screenshot
      const analysis = await runtime.useModel(ModelType.IMAGE_DESCRIPTION, {
        prompt,
        imageUrl: screenshot.base64 || '',
      });

      const analysisText = typeof analysis === 'string' ? analysis : (analysis as any).description || 'Could not analyze screen';

      if (callback) {
        await callback({
          text: analysisText,
          action: 'ANALYZE_SCREEN',
          attachments: [
            {
              id: crypto.randomUUID(),
              url: screenshot.base64 || '',
              title: 'Analyzed Screenshot',
              source: 'computer',
              description: analysisText,
              text: screenshot.base64 || '',
            },
          ],
        });
      }
    } catch (error) {
      if (callback) {
        await callback({
          text: `Failed to analyze screen: ${error instanceof Error ? error.message : String(error)}. Vision model may not be available.`,
          action: 'ANALYZE_SCREEN',
        });
      }
    }
  },
};

