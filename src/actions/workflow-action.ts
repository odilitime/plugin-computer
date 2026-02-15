import type { Action, IAgentRuntime, Memory, State, HandlerCallback } from '@elizaos/core';
import { ComputerService } from '../services/computer-service.js';

export const executeWorkflowAction: Action = {
  name: 'EXECUTE_WORKFLOW',
  similes: ['RUN_WORKFLOW', 'EXECUTE_MACRO', 'RUN_MACRO'],
  description: 'Execute a multi-step automation workflow',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'Execute workflow: move to 100,100, click, type "hello", press enter',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Executing workflow with 4 steps',
          action: 'EXECUTE_WORKFLOW',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return (
      text.includes('workflow') ||
      text.includes('macro') ||
      (text.includes('execute') && text.includes('steps'))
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

    const text = message.content.text || '';

    let result;

    // Check if it's JSON workflow
    if (text.includes('{') && text.includes('}')) {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = await service.executeWorkflowFromJson(jsonMatch[0]);
      } else {
        throw new Error('Could not extract JSON workflow from message');
      }
    } else {
      // Parse as natural language workflow
      const workflowText = text.replace(/^(execute|run)\s+(workflow|macro):?\s*/i, '').trim();
      result = await service.executeWorkflowFromDescription(workflowText);
    }

    if (callback) {
      const statusText = result.success
        ? `Workflow completed successfully. ${result.stepsCompleted}/${result.totalSteps} steps executed in ${result.duration}ms.`
        : `Workflow failed after ${result.stepsCompleted}/${result.totalSteps} steps. Error: ${result.error}`;

      const attachments = result.screenshots?.map((screenshot, index) => ({
        id: crypto.randomUUID(),
        url: screenshot.base64 || '',
        title: `Screenshot ${index + 1}`,
        source: 'computer',
        description: `Workflow screenshot ${index + 1}`,
        text: screenshot.base64 || '',
      }));

      await callback({
        text: statusText,
        action: 'EXECUTE_WORKFLOW',
        attachments,
      });
    }
  },
};

