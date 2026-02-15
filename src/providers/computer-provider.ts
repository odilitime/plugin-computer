import type { Provider, IAgentRuntime, Memory, State } from '@elizaos/core';
import { ComputerService } from '../services/computer-service.js';

export const computerProvider: Provider = {
  name: 'COMPUTER_INFO',
  description: 'Provides information about the computer screen and mouse position',
  get: async (runtime: IAgentRuntime, _message: Memory, _state?: State) => {
    const service = runtime.getService<ComputerService>('COMPUTER');
    if (!service) {
      return {
        text: 'Computer service not registered',
        values: {},
        data: {},
      };
    }

    // Service methods return safe defaults when not available
    const screenSize = await service.getScreenSize();
    const mousePos = await service.getMousePosition();
    const available = service.isAvailable();

    if (!available) {
      return {
        text: 'Computer service running in degraded mode (no display)',
        values: { available: false },
        data: { available: false },
      };
    }

    return {
      text: `Screen: ${screenSize.width}x${screenSize.height}, Mouse: (${mousePos.x}, ${mousePos.y})`,
      values: {
        available: true,
        screenWidth: screenSize.width,
        screenHeight: screenSize.height,
        mouseX: mousePos.x,
        mouseY: mousePos.y,
      },
      data: {
        available: true,
        screen: screenSize,
        mouse: mousePos,
      },
    };
  },
};




