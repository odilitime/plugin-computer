import type { Action, IAgentRuntime, Memory, State, HandlerCallback } from '@elizaos/core';
import { ComputerService } from '../services/computer-service.js';
import type { Point } from '../types/index.js';
import { MouseButton } from '../types/index.js';

export const mouseMoveAction: Action = {
  name: 'MOUSE_MOVE',
  similes: ['MOVE_MOUSE', 'MOVE_CURSOR', 'MOVE_POINTER'],
  description: 'Move the mouse cursor to a specific position on the screen',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'Move the mouse to position 500, 300',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Moving mouse to coordinates (500, 300)',
          action: 'MOUSE_MOVE',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return (
      text.includes('move') &&
      (text.includes('mouse') || text.includes('cursor') || text.includes('pointer')) &&
      /\d+/.test(text)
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
    const coords = text.match(/(\d+)\s*,?\s*(\d+)/);

    if (!coords) {
      throw new Error('Could not extract coordinates from message');
    }

    const point: Point = {
      x: parseInt(coords[1]),
      y: parseInt(coords[2]),
    };

    await service.mouseMove(point);

    if (callback) {
      await callback({
        text: `Mouse moved to position (${point.x}, ${point.y})`,
        action: 'MOUSE_MOVE',
      });
    }
  },
};

export const mouseClickAction: Action = {
  name: 'MOUSE_CLICK',
  similes: ['CLICK', 'CLICK_MOUSE', 'PRESS_MOUSE'],
  description: 'Click the mouse at a specific position',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'Click at position 500, 300',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Clicking at coordinates (500, 300)',
          action: 'MOUSE_CLICK',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return text.includes('click') && /\d+/.test(text);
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
    const coords = text.match(/(\d+)\s*,?\s*(\d+)/);

    if (!coords) {
      throw new Error('Could not extract coordinates from message');
    }

    const point: Point = {
      x: parseInt(coords[1]),
      y: parseInt(coords[2]),
    };

    const button = text.includes('right')
      ? MouseButton.RIGHT
      : text.includes('middle')
        ? MouseButton.MIDDLE
        : MouseButton.LEFT;
    const doubleClick = text.includes('double');

    await service.mouseClick(point, { button, doubleClick });

    if (callback) {
      await callback({
        text: `${doubleClick ? 'Double-clicked' : 'Clicked'} ${button} button at position (${point.x}, ${point.y})`,
        action: 'MOUSE_CLICK',
      });
    }
  },
};

export const mouseDragAction: Action = {
  name: 'MOUSE_DRAG',
  similes: ['DRAG', 'DRAG_MOUSE', 'MOUSE_DRAG_TO'],
  description: 'Drag the mouse from one position to another',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'Drag from 100, 100 to 500, 500',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Dragging from (100, 100) to (500, 500)',
          action: 'MOUSE_DRAG',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return text.includes('drag') && /\d+/.test(text);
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
    const coordMatches = text.matchAll(/(\d+)\s*,?\s*(\d+)/g);
    const coords = Array.from(coordMatches);

    if (coords.length < 2) {
      throw new Error('Could not extract start and end coordinates from message');
    }

    const from: Point = {
      x: parseInt(coords[0][1]),
      y: parseInt(coords[0][2]),
    };

    const to: Point = {
      x: parseInt(coords[1][1]),
      y: parseInt(coords[1][2]),
    };

    await service.mouseDrag(from, to);

    if (callback) {
      await callback({
        text: `Dragged from (${from.x}, ${from.y}) to (${to.x}, ${to.y})`,
        action: 'MOUSE_DRAG',
      });
    }
  },
};

export const mouseScrollAction: Action = {
  name: 'MOUSE_SCROLL',
  similes: ['SCROLL', 'SCROLL_MOUSE', 'WHEEL'],
  description: 'Scroll the mouse wheel',
  examples: [
    [
      {
        name: 'User',
        content: {
          text: 'Scroll down 5 times',
        },
      },
      {
        name: 'Agent',
        content: {
          text: 'Scrolling down 5 times',
          action: 'MOUSE_SCROLL',
        },
      },
    ],
  ],
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content.text?.toLowerCase() || '';
    return text.includes('scroll');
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
    const direction = text.includes('up')
      ? 'up'
      : text.includes('left')
        ? 'left'
        : text.includes('right')
          ? 'right'
          : 'down';

    const amountMatch = text.match(/(\d+)/);
    const amount = amountMatch ? parseInt(amountMatch[1]) : 3;

    await service.mouseScroll({ direction, amount });

    if (callback) {
      await callback({
        text: `Scrolled ${direction} ${amount} times`,
        action: 'MOUSE_SCROLL',
      });
    }
  },
};

