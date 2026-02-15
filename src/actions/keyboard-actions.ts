import type { Action, IAgentRuntime, Memory, State, HandlerCallback } from '@elizaos/core';
import { ComputerService } from '../services/computer-service.js';
import { KeyModifier } from '../types/index.js';

export const keyboardTypeAction: Action = {
  name: 'KEYBOARD_TYPE',
  similes: ['TYPE', 'TYPE_TEXT', 'ENTER_TEXT'],
  description: 'Type text using the keyboard',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'Type "Hello World"',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Typing: Hello World',
          action: 'KEYBOARD_TYPE',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return text.includes('type') || text.includes('enter text');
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

    // Extract text to type - look for quoted text first
    let textToType = '';
    const quotedMatch = text.match(/["'](.+?)["']/);
    if (quotedMatch) {
      textToType = quotedMatch[1];
    } else {
      // Try to extract text after "type" keyword
      const typeIndex = text.toLowerCase().indexOf('type');
      if (typeIndex !== -1) {
        textToType = text.substring(typeIndex + 4).trim();
      }
    }

    if (!textToType) {
      throw new Error('Could not extract text to type from message');
    }

    await service.keyboardType(textToType);

    if (callback) {
      await callback({
        text: `Typed: ${textToType}`,
        action: 'KEYBOARD_TYPE',
      });
    }
  },
};

export const keyboardPressAction: Action = {
  name: 'KEYBOARD_PRESS',
  similes: ['PRESS_KEY', 'PRESS', 'HIT_KEY'],
  description: 'Press a specific key or key combination',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'Press Enter',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Pressing Enter key',
          action: 'KEYBOARD_PRESS',
        },
      },
    ],
    [
      {
        name: 'User',
        content: {
          text: 'Press Ctrl+C',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Pressing Ctrl+C',
          action: 'KEYBOARD_PRESS',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return text.includes('press') || text.includes('hit');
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

    const text = message.content.text?.toLowerCase() || '';

    // Extract key and modifiers
    const modifiers: KeyModifier[] = [];
    let key = '';

    if (text.includes('ctrl') || text.includes('control')) {
      modifiers.push(KeyModifier.CTRL);
    }
    if (text.includes('shift')) {
      modifiers.push(KeyModifier.SHIFT);
    }
    if (text.includes('alt')) {
      modifiers.push(KeyModifier.ALT);
    }
    if (text.includes('meta') || text.includes('cmd') || text.includes('super')) {
      modifiers.push(KeyModifier.META);
    }

    // Extract the main key
    const keyMatch = text.match(/(?:press|hit)\s+(?:key\s+)?(?:ctrl\+|shift\+|alt\+|meta\+|cmd\+)*(\w+)/i);
    if (keyMatch) {
      key = keyMatch[1];
    }

    if (!key) {
      throw new Error('Could not extract key from message');
    }

    await service.keyboardPress(key, { modifiers });

    const modifierStr = modifiers.length > 0 ? modifiers.join('+') + '+' : '';
    if (callback) {
      await callback({
        text: `Pressed ${modifierStr}${key}`,
        action: 'KEYBOARD_PRESS',
      });
    }
  },
};

